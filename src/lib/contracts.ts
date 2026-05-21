export interface ContractAddresses {
  factory: string;
}

export const contractAddresses: Record<number, ContractAddresses> = {
  1: {
    factory: process.env.ETHEREUM_FACTORY_ADDRESS || '0x0000000000000000000000000000000000000000',
  },
  137: {
    factory: process.env.POLYGON_FACTORY_ADDRESS || '0x0000000000000000000000000000000000000000',
  },
  42161: {
    factory: process.env.ARBITRUM_FACTORY_ADDRESS || '0x0000000000000000000000000000000000000000',
  },
  8453: {
    factory: process.env.BASE_FACTORY_ADDRESS || '0x0000000000000000000000000000000000000000',
  },
};

export function getContractAddresses(chainId: number): ContractAddresses | undefined {
  return contractAddresses[chainId];
}
