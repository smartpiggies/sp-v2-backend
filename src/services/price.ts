import { getDatabase } from '../db';
import logger from '../lib/logger';

export interface PriceUpdate {
  chainId: number;
  underlying: string;
  price: string;
  timestamp: number;
}

export function recordPrice(update: PriceUpdate): void {
  const db = getDatabase();
  const stmt = db.prepare(
    `INSERT INTO price_feeds (chain_id, underlying, price, timestamp)
     VALUES (?, ?, ?, ?)
     ON CONFLICT(chain_id, underlying, timestamp) DO UPDATE SET price = excluded.price`
  );
  stmt.run(update.chainId, update.underlying, update.price, update.timestamp);
}

export function getLatestPrice(chainId: number, underlying: string): PriceUpdate | undefined {
  const db = getDatabase();
  const row = db
    .prepare(
      `SELECT chain_id as chainId, underlying, price, timestamp
       FROM price_feeds
       WHERE chain_id = ? AND underlying = ?
       ORDER BY timestamp DESC
       LIMIT 1`
    )
    .get(chainId, underlying) as PriceUpdate | undefined;
  return row;
}

export function getPriceHistory(
  chainId: number,
  underlying: string,
  from: number,
  to: number
): PriceUpdate[] {
  const db = getDatabase();
  return db
    .prepare(
      `SELECT chain_id as chainId, underlying, price, timestamp
       FROM price_feeds
       WHERE chain_id = ? AND underlying = ? AND timestamp >= ? AND timestamp <= ?
       ORDER BY timestamp ASC`
    )
    .all(chainId, underlying, from, to) as PriceUpdate[];
}

export async function startPriceFeedPolling(): Promise<void> {
  logger.info('Price feed service initialized (placeholder - oracle callbacks populate prices)');
}
