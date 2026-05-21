export const schema = `
-- Core tables
CREATE TABLE IF NOT EXISTS options (
  id TEXT PRIMARY KEY,
  chain_id INTEGER NOT NULL,
  contract_address TEXT NOT NULL,
  token_id INTEGER NOT NULL,
  writer TEXT NOT NULL,
  holder TEXT NOT NULL,
  collateral_token TEXT NOT NULL,
  collateral_amount TEXT NOT NULL,
  underlying TEXT NOT NULL,
  strike_price TEXT NOT NULL,
  expiry INTEGER NOT NULL,
  option_type TEXT NOT NULL,
  exercise_style TEXT NOT NULL,
  settlement_style TEXT NOT NULL,
  is_active INTEGER DEFAULT 1,
  is_settled INTEGER DEFAULT 0,
  payout TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS auctions (
  id TEXT PRIMARY KEY,
  option_id TEXT NOT NULL REFERENCES options(id),
  chain_id INTEGER NOT NULL,
  start_price TEXT NOT NULL,
  end_price TEXT NOT NULL,
  start_time INTEGER NOT NULL,
  end_time INTEGER NOT NULL,
  highest_bidder TEXT,
  highest_bid TEXT,
  is_active INTEGER DEFAULT 1,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  chain_id INTEGER NOT NULL,
  block_number INTEGER NOT NULL,
  transaction_hash TEXT NOT NULL,
  log_index INTEGER NOT NULL,
  event_name TEXT NOT NULL,
  contract_address TEXT NOT NULL,
  args TEXT NOT NULL,
  timestamp INTEGER NOT NULL,
  UNIQUE(chain_id, transaction_hash, log_index)
);

CREATE TABLE IF NOT EXISTS price_feeds (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  chain_id INTEGER NOT NULL,
  underlying TEXT NOT NULL,
  price TEXT NOT NULL,
  timestamp INTEGER NOT NULL,
  UNIQUE(chain_id, underlying, timestamp)
);

CREATE TABLE IF NOT EXISTS sync_state (
  chain_id INTEGER PRIMARY KEY,
  last_indexed_block INTEGER NOT NULL,
  last_indexed_timestamp INTEGER NOT NULL,
  safe_block INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_options_chain ON options(chain_id);
CREATE INDEX IF NOT EXISTS idx_options_writer ON options(writer);
CREATE INDEX IF NOT EXISTS idx_options_holder ON options(holder);
CREATE INDEX IF NOT EXISTS idx_options_underlying ON options(underlying);
CREATE INDEX IF NOT EXISTS idx_auctions_option ON auctions(option_id);
CREATE INDEX IF NOT EXISTS idx_events_chain ON events(chain_id);
CREATE INDEX IF NOT EXISTS idx_events_name ON events(event_name);
CREATE INDEX IF NOT EXISTS idx_events_block ON events(chain_id, block_number);
CREATE INDEX IF NOT EXISTS idx_price_feeds ON price_feeds(chain_id, underlying);
`;
