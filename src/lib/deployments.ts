import { config } from '../config';

export type Address = `0x${string}`;

export interface PriceResolverRegistry {
  ETHUSD: Address;
  BTCUSD: Address;
  XAUUSD: Address;
  XAGUSD: Address;
  LINKUSD: Address;
}

export interface SmartPiggiesDeployment {
  chainId: number;
  chainName: 'arbitrum';
  network: 'arbitrum-one';
  protocolVersion: 'v1';
  mode: 'read-only';
  deploymentBlock: number;
  contracts: {
    smartPiggies: Address;
    piggyCompanion: Address;
    truffleToken: Address;
    dataProvider: Address;
    priceResolvers: PriceResolverRegistry;
  };
  admin: {
    writesEnabled: false;
    settlementEnabled: false;
    oracleFulfillmentEnabled: false;
    backendSignerConfigured: false;
    note: string;
  };
}

export const arbitrumV1Deployment: SmartPiggiesDeployment = {
  chainId: 42161,
  chainName: 'arbitrum',
  network: 'arbitrum-one',
  protocolVersion: 'v1',
  mode: 'read-only',
  deploymentBlock: config.ARBITRUM_V1_DEPLOYMENT_BLOCK,
  contracts: {
    smartPiggies: '0x013a50da2aF5D5d31572AABf289aFdCf8FF485Bd',
    piggyCompanion: '0xd59624C2fC3763F388f3316cB0f287908526158A',
    truffleToken: '0x036C4A07468558A08d594d56DE6747F7E9E43F77',
    dataProvider: '0xbC4AbCA9195Ab12316de14426f33e3Fd5496F919',
    priceResolvers: {
      ETHUSD: '0xDAf2bb291F394f732308a760B8ce7D6d4F21a9ea',
      BTCUSD: '0xb839f1E75FCB54004b6287a30C534e9C922896fD',
      XAUUSD: '0xaa99B5424586B68ea89949E7685A0218D506bD5b',
      XAGUSD: '0x72Ee2614953A8Cd11DaCB377Af30320913B3A5d7',
      LINKUSD: '0xF6b33DE49eF37EFD2b5912Ec996b2E579983Aa30',
    },
  },
  admin: {
    writesEnabled: false,
    settlementEnabled: false,
    oracleFulfillmentEnabled: false,
    backendSignerConfigured: false,
    note: 'Backend revival is intentionally read-only: no private key, settlement, or oracle fulfillment is configured.',
  },
};

export const deploymentsByChainId = {
  [arbitrumV1Deployment.chainId]: arbitrumV1Deployment,
} as const satisfies Record<number, SmartPiggiesDeployment>;

export function getDeployment(chainId: number): SmartPiggiesDeployment | undefined {
  return deploymentsByChainId[chainId as keyof typeof deploymentsByChainId];
}

export function getIndexerStartBlock(chainId: number): number {
  const deployment = getDeployment(chainId);
  return config.START_BLOCK ?? deployment?.deploymentBlock ?? 0;
}
