import {
  createPublicClient,
  http,
  type PublicClient,
  type Log,
  decodeEventLog,
  toEventSelector,
  type Chain,
} from 'viem';
import { arbitrum } from 'viem/chains';
import { getDatabase } from '../db';
import logger from '../lib/logger';
import { getContractAddresses } from '../lib/contracts';
import { getIndexerStartBlock } from '../lib/deployments';
import {
  piggyFactoryAbi,
  piggyOptionAbi,
  auctionManagerAbi,
  oracleResolverAbi,
  oracleRegistryAbi,
} from '../lib/abis';
import {
  insertEvent,
  handleFactoryEvent,
  handleOptionEvent,
  handleAuctionEvent,
  handleOracleEvent,
  handleOracleRegistryEvent,
  type ParsedEvent,
} from '../services/indexer';
import type { Server as SocketIOServer } from 'socket.io';
import type { ChainConfig } from '../lib/chains';
import type { WatcherState } from './types';

const viemChains: Record<number, Chain> = {
  42161: arbitrum,
};

const allAbis = [
  piggyFactoryAbi,
  piggyOptionAbi,
  auctionManagerAbi,
  oracleResolverAbi,
  oracleRegistryAbi,
];

export class ChainWatcher {
  private client: PublicClient;
  private state: WatcherState;
  private interval: ReturnType<typeof setInterval> | null = null;
  private io?: SocketIOServer;
  private factoryAddress: string;
  private knownPiggies: Set<string> = new Set();
  private auctionManagerAddress?: string;
  private oracleResolverAddress?: string;
  private oracleRegistryAddress?: string;

  constructor(private config: ChainConfig, io?: SocketIOServer) {
    this.client = createPublicClient({
      chain: viemChains[config.id] || arbitrum,
      transport: http(config.rpcUrl, { timeout: 30000, retryCount: 3 }),
    }) as PublicClient;

    this.state = {
      chainId: config.id,
      lastIndexedBlock: 0,
      safeBlock: 0,
      isRunning: false,
      errorCount: 0,
    };

    this.io = io;
    const addrs = getContractAddresses(config.id);
    if (!addrs) {
      throw new Error(`No contract registry configured for chain ${config.id}`);
    }
    this.factoryAddress = addrs.factory;
    this.auctionManagerAddress = addrs.piggyCompanion.toLowerCase();
    this.oracleResolverAddress = addrs.dataProvider.toLowerCase();
  }

  async start(startBlock?: number): Promise<void> {
    if (this.state.isRunning) return;

    const db = getDatabase();
    const row = db
      .prepare('SELECT last_indexed_block FROM sync_state WHERE chain_id = ?')
      .get(this.config.id) as { last_indexed_block: number } | undefined;

    let fromBlock = startBlock ?? row?.last_indexed_block ?? getIndexerStartBlock(this.config.id);

    if (fromBlock === 0 && !row) {
      logger.warn(
        { chainId: this.config.id },
        'Starting indexer from genesis because START_BLOCK/ARBITRUM_V1_DEPLOYMENT_BLOCK is not configured'
      );
    }

    this.state.lastIndexedBlock = fromBlock;
    this.state.isRunning = true;

    // Resolve component addresses from factory if V1 exposes them; otherwise keep registry values.
    try {
      const [am, or] = await Promise.all([
        this.client.readContract({
          address: this.factoryAddress as `0x${string}`,
          abi: piggyFactoryAbi,
          functionName: 'getAuctionManager',
        }).catch(() => undefined),
        this.client.readContract({
          address: this.factoryAddress as `0x${string}`,
          abi: piggyFactoryAbi,
          functionName: 'getOracleResolver',
        }).catch(() => undefined),
      ]);
      if (am) this.auctionManagerAddress = (am as string).toLowerCase();
      if (or) this.oracleResolverAddress = (or as string).toLowerCase();
      // Oracle registry is not directly exposed; could be queried from resolver if needed
      logger.info(
        { chainId: this.config.id, auctionManager: this.auctionManagerAddress, oracleResolver: this.oracleResolverAddress },
        'Resolved component addresses'
      );
    } catch (e) {
      logger.warn({ chainId: this.config.id, error: (e as Error).message }, 'Could not resolve component addresses');
    }

    // Load known piggies from DB
    try {
      const rows = db
        .prepare('SELECT contract_address FROM options WHERE chain_id = ?')
        .all(this.config.id) as { contract_address: string }[];
      for (const r of rows) {
        this.knownPiggies.add(r.contract_address.toLowerCase());
      }
      logger.info({ chainId: this.config.id, count: this.knownPiggies.size }, 'Loaded known piggies');
    } catch (e) {
      logger.warn({ chainId: this.config.id, error: (e as Error).message }, 'Failed to load known piggies');
    }

    this.interval = setInterval(() => this.tick(), this.config.pollIntervalMs);
    await this.tick();
    logger.info({ chainId: this.config.id, fromBlock }, 'Chain watcher started');
  }

  stop(): void {
    this.state.isRunning = false;
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
    }
    logger.info({ chainId: this.config.id }, 'Chain watcher stopped');
  }

  getState(): WatcherState {
    return { ...this.state };
  }

  private async tick(): Promise<void> {
    if (!this.state.isRunning) return;
    const db = getDatabase();

    try {
      const latestBlock = await this.client.getBlockNumber();
      const safeBlock = Number(latestBlock) - this.config.confirmations;

      if (safeBlock <= this.state.lastIndexedBlock) return;

      // Reorg detection: if safeBlock < lastIndexedBlock, we need to rewind
      if (safeBlock < this.state.lastIndexedBlock) {
        logger.warn(
          { chainId: this.config.id, lastIndexed: this.state.lastIndexedBlock, safeBlock },
          'Reorg detected, rewinding'
        );
        db.prepare('DELETE FROM events WHERE chain_id = ? AND block_number > ?').run(this.config.id, safeBlock);
        this.state.lastIndexedBlock = safeBlock;
      }

      const fromBlock = BigInt(this.state.lastIndexedBlock + 1);
      const toBlock = BigInt(safeBlock);

      // Collect addresses to watch
      const configuredAddresses = getContractAddresses(this.config.id)?.watchAddresses ?? [];
      const addresses: `0x${string}`[] = [...configuredAddresses];
      if (this.auctionManagerAddress) addresses.push(this.auctionManagerAddress as `0x${string}`);
      if (this.oracleResolverAddress) addresses.push(this.oracleResolverAddress as `0x${string}`);
      for (const piggy of this.knownPiggies) {
        addresses.push(piggy as `0x${string}`);
      }
      const uniqueAddresses = [...new Set(addresses.map((address) => address.toLowerCase() as `0x${string}`))];

      // Batch in chunks of 2000 blocks to avoid RPC limits
      const CHUNK = 2000;
      for (let start = Number(fromBlock); start <= Number(toBlock); start += CHUNK) {
        const end = Math.min(start + CHUNK - 1, Number(toBlock));
        const logs = await this.client.getLogs({
          address: uniqueAddresses,
          fromBlock: BigInt(start),
          toBlock: BigInt(end),
        });

        for (const log of logs) {
          await this.processLog(log);
        }
      }

      this.state.lastIndexedBlock = safeBlock;
      this.state.safeBlock = safeBlock;
      this.state.errorCount = 0;

      db.prepare(
        `INSERT INTO sync_state (chain_id, last_indexed_block, last_indexed_timestamp, safe_block)
         VALUES (?, ?, ?, ?)
         ON CONFLICT(chain_id) DO UPDATE SET
           last_indexed_block = excluded.last_indexed_block,
           last_indexed_timestamp = excluded.last_indexed_timestamp,
           safe_block = excluded.safe_block`
      ).run(this.config.id, safeBlock, Date.now(), safeBlock);
    } catch (e) {
      this.state.errorCount++;
      logger.error(
        { chainId: this.config.id, error: (e as Error).message, errorCount: this.state.errorCount },
        'Watcher tick failed'
      );
      if (this.state.errorCount > 10) {
        logger.error({ chainId: this.config.id }, 'Too many errors, stopping watcher');
        this.stop();
      }
    }
  }

  private async processLog(log: Log): Promise<void> {
    const db = getDatabase();
    const address = (log.address as string).toLowerCase();

    // Determine which ABI to use
    let abi: typeof piggyFactoryAbi | typeof piggyOptionAbi | typeof auctionManagerAbi | typeof oracleResolverAbi | typeof oracleRegistryAbi | undefined;
    if (address === this.factoryAddress.toLowerCase()) {
      abi = piggyFactoryAbi;
    } else if (address === (this.auctionManagerAddress || '').toLowerCase()) {
      abi = auctionManagerAbi;
    } else if (address === (this.oracleResolverAddress || '').toLowerCase()) {
      abi = oracleResolverAbi;
    } else if (this.knownPiggies.has(address)) {
      abi = piggyOptionAbi;
    } else {
      return; // Unknown contract
    }

    // Find matching event by topic0
    const eventName = this.findEventName(abi, log.topics[0] as string);
    if (!eventName) return;

    let decoded: Record<string, unknown>;
    try {
      decoded = decodeEventLog({
        abi: abi as readonly unknown[],
        data: log.data,
        topics: log.topics,
      }).args as Record<string, unknown>;
    } catch (e) {
      logger.debug({ chainId: this.config.id, tx: log.transactionHash, error: (e as Error).message }, 'Failed to decode log');
      return;
    }

    const evt: ParsedEvent = {
      chainId: this.config.id,
      blockNumber: Number(log.blockNumber),
      transactionHash: log.transactionHash || '',
      logIndex: Number(log.logIndex),
      eventName,
      contractAddress: address,
      args: decoded,
      timestamp: Number((await this.client.getBlock({ blockNumber: log.blockNumber ?? undefined })).timestamp),
    };

    insertEvent(db, evt);

    if (address === this.factoryAddress.toLowerCase()) {
      await handleFactoryEvent(evt, this.io);
      // If a new piggy was created, add it to known set for future indexing
      if (eventName === 'PiggyCreated') {
        const piggyAddr = ((decoded as { piggyAddress: string }).piggyAddress || '').toLowerCase();
        if (piggyAddr) this.knownPiggies.add(piggyAddr);
      }
    } else if (this.knownPiggies.has(address)) {
      await handleOptionEvent(evt, this.io);
    } else if (address === (this.auctionManagerAddress || '').toLowerCase()) {
      await handleAuctionEvent(evt, this.io);
    } else if (address === (this.oracleResolverAddress || '').toLowerCase()) {
      await handleOracleEvent(evt, this.io);
    }
  }

  private findEventName(
    abi: typeof piggyFactoryAbi | typeof piggyOptionAbi | typeof auctionManagerAbi | typeof oracleResolverAbi | typeof oracleRegistryAbi,
    topic0: string
  ): string | undefined {
    for (const item of abi) {
      if (item.type !== 'event') continue;
      try {
        const hash = toEventSelector(`${item.name}(${item.inputs.map((i: { type: string }) => i.type).join(',')})`);
        if (hash === topic0) return item.name;
      } catch {
        // ignore
      }
    }
    return undefined;
  }
}
