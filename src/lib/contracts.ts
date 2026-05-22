import { getDeployment, type Address, type PriceResolverRegistry } from './deployments';

export interface ContractAddresses {
  factory: Address;
  smartPiggies: Address;
  piggyCompanion: Address;
  truffleToken: Address;
  dataProvider: Address;
  priceResolvers: PriceResolverRegistry;
  watchAddresses: Address[];
}

export const contractAddresses: Record<number, ContractAddresses> = {
  42161: {
    factory: getDeployment(42161)!.contracts.smartPiggies,
    smartPiggies: getDeployment(42161)!.contracts.smartPiggies,
    piggyCompanion: getDeployment(42161)!.contracts.piggyCompanion,
    truffleToken: getDeployment(42161)!.contracts.truffleToken,
    dataProvider: getDeployment(42161)!.contracts.dataProvider,
    priceResolvers: getDeployment(42161)!.contracts.priceResolvers,
    watchAddresses: [
      getDeployment(42161)!.contracts.smartPiggies,
      getDeployment(42161)!.contracts.piggyCompanion,
      getDeployment(42161)!.contracts.dataProvider,
      ...Object.values(getDeployment(42161)!.contracts.priceResolvers),
    ],
  },
};

export function getContractAddresses(chainId: number): ContractAddresses | undefined {
  return contractAddresses[chainId];
}
