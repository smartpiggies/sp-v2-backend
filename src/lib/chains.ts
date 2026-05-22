import { config } from '../config';

export interface ChainConfig {
  id: number;
  name: string;
  rpcUrl: string;
  blockTimeMs: number;
  pollIntervalMs: number;
  confirmations: number;
}

const allChains: ChainConfig[] = [
  {
    id: 42161,
    name: 'arbitrum',
    rpcUrl: config.ARBITRUM_RPC_URL,
    blockTimeMs: 250,
    pollIntervalMs: config.CHAIN_POLL_INTERVAL_MS,
    confirmations: 5,
  },
];

const enabledChainIds = new Set(
  config.ENABLED_CHAINS.split(',')
    .map((id) => Number(id.trim()))
    .filter((id) => Number.isInteger(id))
);

export const chains: ChainConfig[] = allChains.filter((chain) => enabledChainIds.has(chain.id));

export function getChainConfig(chainId: number): ChainConfig | undefined {
  return chains.find((c) => c.id === chainId);
}
