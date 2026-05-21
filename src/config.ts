import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

const configSchema = z.object({
  PORT: z.string().default('4000').transform(Number),
  DATABASE_PATH: z.string().default('./data/smartpiggies.db'),
  POLYGON_RPC_URL: z.string().url().default('https://polygon-rpc.com'),
  ARBITRUM_RPC_URL: z.string().url().default('https://arb1.arbitrum.io/rpc'),
  BASE_RPC_URL: z.string().url().default('https://mainnet.base.org'),
  ETHEREUM_RPC_URL: z.string().url().default('https://eth.llamarpc.com'),
  POLYGON_FACTORY_ADDRESS: z.string().regex(/^0x[a-fA-F0-9]{40}$/).default('0x0000000000000000000000000000000000000000'),
  ARBITRUM_FACTORY_ADDRESS: z.string().regex(/^0x[a-fA-F0-9]{40}$/).default('0x0000000000000000000000000000000000000000'),
  BASE_FACTORY_ADDRESS: z.string().regex(/^0x[a-fA-F0-9]{40}$/).default('0x0000000000000000000000000000000000000000'),
  ETHEREUM_FACTORY_ADDRESS: z.string().regex(/^0x[a-fA-F0-9]{40}$/).default('0x0000000000000000000000000000000000000000'),
  CHAIN_POLL_INTERVAL_MS: z.string().default('5000').transform(Number),
  LOG_LEVEL: z.enum(['trace', 'debug', 'info', 'warn', 'error', 'fatal']).default('info'),
});

export const config = configSchema.parse(process.env);
