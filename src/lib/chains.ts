export interface ChainConfig {
  id: number;
  name: string;
  rpcUrl: string;
  blockTimeMs: number;
  pollIntervalMs: number;
  confirmations: number;
}

export const chains: ChainConfig[] = [
  {
    id: 1,
    name: 'ethereum',
    rpcUrl: process.env.ETHEREUM_RPC_URL || 'https://eth.llamarpc.com',
    blockTimeMs: 12000,
    pollIntervalMs: Number(process.env.CHAIN_POLL_INTERVAL_MS || 5000),
    confirmations: 2,
  },
  {
    id: 137,
    name: 'polygon',
    rpcUrl: process.env.POLYGON_RPC_URL || 'https://polygon-rpc.com',
    blockTimeMs: 2000,
    pollIntervalMs: Number(process.env.CHAIN_POLL_INTERVAL_MS || 5000),
    confirmations: 10,
  },
  {
    id: 42161,
    name: 'arbitrum',
    rpcUrl: process.env.ARBITRUM_RPC_URL || 'https://arb1.arbitrum.io/rpc',
    blockTimeMs: 250,
    pollIntervalMs: Number(process.env.CHAIN_POLL_INTERVAL_MS || 5000),
    confirmations: 5,
  },
  {
    id: 8453,
    name: 'base',
    rpcUrl: process.env.BASE_RPC_URL || 'https://mainnet.base.org',
    blockTimeMs: 2000,
    pollIntervalMs: Number(process.env.CHAIN_POLL_INTERVAL_MS || 5000),
    confirmations: 5,
  },
];

export function getChainConfig(chainId: number): ChainConfig | undefined {
  return chains.find((c) => c.id === chainId);
}
