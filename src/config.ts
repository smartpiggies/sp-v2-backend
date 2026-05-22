import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

const configSchema = z.object({
  PORT: z.string().default('4000').transform(Number),
  DATABASE_PATH: z.string().default('./data/smartpiggies.db'),
  ARBITRUM_RPC_URL: z.string().url().default('https://arb1.arbitrum.io/rpc'),
  ENABLED_CHAINS: z.string().default('42161'),
  START_BLOCK: z.preprocess(
    (value) => value === '' ? undefined : value,
    z.string().regex(/^\d+$/).optional().transform((value) => value ? Number(value) : undefined)
  ),
  ARBITRUM_V1_DEPLOYMENT_BLOCK: z.string().regex(/^\d+$/).default('0').transform(Number),
  CHAIN_POLL_INTERVAL_MS: z.string().default('5000').transform(Number),
  CORS_ORIGINS: z.string().default('https://smartpiggies.com,https://www.smartpiggies.com'),
  SOCKET_ORIGINS: z.string().default('https://smartpiggies.com,https://www.smartpiggies.com'),
  READ_ONLY_MODE: z.string().default('true').transform((value) => value !== 'false'),
  WRITES_ENABLED: z.string().default('false').transform((value) => value === 'true'),
  SETTLEMENT_ENABLED: z.string().default('false').transform((value) => value === 'true'),
  ORACLE_FULFILLMENT_ENABLED: z.string().default('false').transform((value) => value === 'true'),
  LOG_LEVEL: z.enum(['trace', 'debug', 'info', 'warn', 'error', 'fatal']).default('info'),
});

export const config = configSchema.parse(process.env);
