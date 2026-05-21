import { getAddress, type Log, type DecodeEventLogReturnType } from 'viem';
import { getDatabase } from '../db';
import logger from '../lib/logger';
import type { Server } from 'socket.io';
import {
  piggyFactoryAbi,
  piggyOptionAbi,
  auctionManagerAbi,
  oracleResolverAbi,
  oracleRegistryAbi,
} from '../lib/abis';
import { recordPrice } from './price';

export type ParsedEvent = {
  chainId: number;
  blockNumber: number;
  transactionHash: string;
  logIndex: number;
  eventName: string;
  contractAddress: string;
  args: Record<string, unknown>;
  timestamp: number;
};

function serializeArgs(args: Record<string, unknown>): string {
  return JSON.stringify(args, (_key, value) =>
    typeof value === 'bigint' ? value.toString() : value
  );
}

export function insertEvent(db: ReturnType<typeof getDatabase>, evt: ParsedEvent): void {
  const stmt = db.prepare(
    `INSERT INTO events (chain_id, block_number, transaction_hash, log_index, event_name, contract_address, args, timestamp)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(chain_id, transaction_hash, log_index) DO NOTHING`
  );
  stmt.run(
    evt.chainId,
    evt.blockNumber,
    evt.transactionHash,
    evt.logIndex,
    evt.eventName,
    evt.contractAddress,
    serializeArgs(evt.args),
    evt.timestamp
  );
}

function generateOptionId(chainId: number, address: string): string {
  return `${chainId}:${getAddress(address)}`;
}

function generateAuctionId(chainId: number, optionAddress: string): string {
  return `${chainId}:${getAddress(optionAddress)}`;
}

export async function handleFactoryEvent(
  evt: ParsedEvent,
  io?: Server
): Promise<void> {
  const db = getDatabase();

  if (evt.eventName === 'PiggyCreated') {
    const args = evt.args as {
      creator: string;
      piggyAddress: string;
      collateralToken: string;
      isPut: boolean;
      isEuropean: boolean;
      strikePrice: string;
      expiryTime: string;
    };

    const optionId = generateOptionId(evt.chainId, args.piggyAddress);
    const now = Date.now();

    db.prepare(
      `INSERT INTO options (
        id, chain_id, contract_address, token_id, writer, holder,
        collateral_token, collateral_amount, underlying, strike_price,
        expiry, option_type, exercise_style, settlement_style,
        is_active, is_settled, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        writer = excluded.writer,
        holder = excluded.holder,
        updated_at = excluded.updated_at`
    ).run(
      optionId,
      evt.chainId,
      getAddress(args.piggyAddress),
      0,
      getAddress(args.creator),
      getAddress(args.creator),
      getAddress(args.collateralToken),
      '0',
      getAddress(args.collateralToken),
      args.strikePrice,
      Number(args.expiryTime),
      args.isPut ? 'put' : 'call',
      args.isEuropean ? 'european' : 'american',
      'standard',
      1,
      0,
      now,
      now
    );

    io?.emit('option:created', { optionId, ...args });
  }
}

export async function handleOptionEvent(
  evt: ParsedEvent,
  io?: Server
): Promise<void> {
  const db = getDatabase();
  const optionId = generateOptionId(evt.chainId, evt.contractAddress);

  if (evt.eventName === 'OptionSettled') {
    const args = evt.args as {
      settler: string;
      writer: string;
      holder: string;
      writerPayout: string;
      holderPayout: string;
    };

    db.prepare(
      `UPDATE options SET
        is_active = 0,
        is_settled = 1,
        payout = ?,
        updated_at = ?
      WHERE id = ?`
    ).run(args.holderPayout, Date.now(), optionId);

    io?.emit('option:settled', { optionId, ...args });
  } else if (evt.eventName === 'SettlementRequested') {
    const args = evt.args as {
      requester: string;
      dataResolver: string;
      oracleFee: string;
    };
    io?.emit('oracle:requested', { optionId, ...args });
  } else if (evt.eventName === 'OracleReturned') {
    const args = evt.args as {
      resolver: string;
      price: string;
      timestamp: string;
    };
    recordPrice({
      chainId: evt.chainId,
      underlying: evt.contractAddress,
      price: args.price,
      timestamp: Number(args.timestamp),
    });
    io?.emit('price:update', { optionId, ...args });
  } else if (evt.eventName === 'OptionSplit') {
    const args = evt.args as {
      splitter: string;
      originalPiggy: string;
      splitPiggyOne: string;
      splitPiggyTwo: string;
      splitAmount: string;
    };
    io?.emit('option:split', { optionId, ...args });
  } else if (evt.eventName === 'OptionTransferred') {
    const args = evt.args as { from: string; to: string };
    db.prepare(
      `UPDATE options SET holder = ?, updated_at = ? WHERE id = ?`
    ).run(getAddress(args.to), Date.now(), optionId);
    io?.emit('option:transferred', { optionId, ...args });
  }
}

export async function handleAuctionEvent(
  evt: ParsedEvent,
  io?: Server
): Promise<void> {
  const db = getDatabase();
  const auctionId = generateAuctionId(evt.chainId, evt.contractAddress);
  const optionId = generateOptionId(evt.chainId, evt.contractAddress);

  if (evt.eventName === 'AuctionStarted') {
    const args = evt.args as {
      optionAddress: string;
      seller: string;
      startPrice: string;
      reservePrice: string;
      expiryTime: string;
    };
    const now = Date.now();

    db.prepare(
      `INSERT INTO auctions (
        id, option_id, chain_id, start_price, end_price,
        start_time, end_time, is_active, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        start_price = excluded.start_price,
        end_price = excluded.end_price,
        start_time = excluded.start_time,
        end_time = excluded.end_time,
        is_active = 1,
        updated_at = excluded.updated_at`
    ).run(
      auctionId,
      optionId,
      evt.chainId,
      args.startPrice,
      args.reservePrice,
      now,
      Number(args.expiryTime),
      1,
      now,
      now
    );

    io?.emit('auction:started', { auctionId, optionId, ...args });
  } else if (evt.eventName === 'BidPlaced') {
    const args = evt.args as {
      optionAddress: string;
      bidder: string;
      bidAmount: string;
      cooldownEnd: string;
    };

    db.prepare(
      `UPDATE auctions SET
        highest_bidder = ?,
        highest_bid = ?,
        updated_at = ?
      WHERE id = ?`
    ).run(getAddress(args.bidder), args.bidAmount, Date.now(), auctionId);

    io?.emit('auction:bid', { auctionId, optionId, ...args });
  } else if (evt.eventName === 'AuctionSettled') {
    const args = evt.args as {
      optionAddress: string;
      buyer: string;
      seller: string;
      premium: string;
      fee: string;
    };

    db.prepare(
      `UPDATE auctions SET
        is_active = 0,
        updated_at = ?
      WHERE id = ?`
    ).run(Date.now(), auctionId);

    db.prepare(
      `UPDATE options SET holder = ?, updated_at = ? WHERE id = ?`
    ).run(getAddress(args.buyer), Date.now(), optionId);

    io?.emit('auction:settled', { auctionId, optionId, ...args });
  } else if (evt.eventName === 'AuctionEnded') {
    const args = evt.args as { optionAddress: string; seller: string };

    db.prepare(
      `UPDATE auctions SET
        is_active = 0,
        updated_at = ?
      WHERE id = ?`
    ).run(Date.now(), auctionId);

    io?.emit('auction:ended', { auctionId, optionId, ...args });
  }
}

export async function handleOracleEvent(
  evt: ParsedEvent,
  io?: Server
): Promise<void> {
  if (evt.eventName === 'PriceRequested') {
    const args = evt.args as {
      requestId: string;
      requester: string;
      targetContract: string;
      oracle: string;
      requestType: number;
      fee: string;
    };
    io?.emit('oracle:priceRequested', { chainId: evt.chainId, ...args });
  } else if (evt.eventName === 'PriceFulfilled') {
    const args = evt.args as {
      requestId: string;
      targetContract: string;
      price: string;
      requestType: number;
    };
    io?.emit('oracle:priceFulfilled', { chainId: evt.chainId, ...args });
  }
}

export async function handleOracleRegistryEvent(
  evt: ParsedEvent,
  _io?: Server
): Promise<void> {
  logger.debug({ event: evt.eventName, chainId: evt.chainId }, 'OracleRegistry event');
}
