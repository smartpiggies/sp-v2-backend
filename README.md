# SmartPiggies Backend Revival

Read-only Fastify backend/indexer for reviving the SmartPiggies V1 app on Arbitrum One.

## Tech Stack

- **Node.js 20+** with TypeScript
- **Fastify** — HTTP framework
- **Socket.IO** — Real-time WebSocket push
- **better-sqlite3** — Lightweight database
- **viem v2** — On-chain event reading
- **Pino** — Logging

## Setup

```bash
npm install
cp .env.example .env
# Set ARBITRUM_RPC_URL and START_BLOCK/ARBITRUM_V1_DEPLOYMENT_BLOCK for the V1 deployment.
npm run build
npm start
```

The confirmed Arbitrum One V1 contract registry is compiled into `src/lib/deployments.ts`; do not add private keys or signer secrets to this backend.

## Development

```bash
npm run dev    # Runs with tsx (hot reload)
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/options` | List options (filters: chain_id, type, status, underlying, page, limit) |
| GET | `/options/:id` | Single option by ID |
| GET | `/options/chain/:chainId` | Options for a chain |
| GET | `/options/address/:address` | Options for an address |
| GET | `/auctions` | Active auctions |
| GET | `/auctions/:id` | Single auction |
| GET | `/stats` | Aggregate statistics |
| GET | `/chains` | Supported chains + sync status |
| GET | `/oracle/requests` | Oracle price requests |
| GET | `/health` | Health check |

## Socket.IO Events

| Event | Description |
|-------|-------------|
| `option:created` | New option created |
| `auction:started` | Auction began |
| `auction:bid` | New bid placed |
| `auction:ended` | Auction concluded |
| `option:settled` | Option settled |
| `price:update` | Price feed update |

## Docker

```bash
docker build -t sp-v2-backend .
docker run -p 4000:4000 --env-file .env sp-v2-backend
```

## Environment Variables

See `.env.example` for all supported variables. Defaults are read-only and enable only Arbitrum One (`42161`):

| Variable | Default | Notes |
|----------|---------|-------|
| `ARBITRUM_RPC_URL` | `https://arb1.arbitrum.io/rpc` | Use a production RPC endpoint on Hostinger. |
| `ENABLED_CHAINS` | `42161` | Arbitrum One is the only supported live chain in this revival backend. |
| `START_BLOCK` | unset | Overrides the indexer start block for all chains. |
| `ARBITRUM_V1_DEPLOYMENT_BLOCK` | `0` | Registry start block used when DB sync state and `START_BLOCK` are absent. Set this to the V1 deployment block before production backfill. |
| `CORS_ORIGINS` | `https://smartpiggies.com,https://www.smartpiggies.com` | Explicit browser API origins. |
| `SOCKET_ORIGINS` | `https://smartpiggies.com,https://www.smartpiggies.com` | Explicit Socket.IO origins. |
| `READ_ONLY_MODE` | `true` | Rejects non-GET HTTP requests. |
| `WRITES_ENABLED` | `false` | Metadata guard; writes are not implemented. |
| `SETTLEMENT_ENABLED` | `false` | Metadata guard; settlement is disabled. |
| `ORACLE_FULFILLMENT_ENABLED` | `false` | Metadata guard; oracle fulfillment is disabled. |

## Confirmed V1 Addresses

| Contract | Address |
|----------|---------|
| SmartPiggies | `0x013a50da2aF5D5d31572AABf289aFdCf8FF485Bd` |
| PiggyCompanion | `0xd59624C2fC3763F388f3316cB0f287908526158A` |
| TruffleToken | `0x036C4A07468558A08d594d56DE6747F7E9E43F77` |
| DataProvider | `0xbC4AbCA9195Ab12316de14426f33e3Fd5496F919` |
| ETHUSD resolver | `0xDAf2bb291F394f732308a760B8ce7D6d4F21a9ea` |
| BTCUSD resolver | `0xb839f1E75FCB54004b6287a30C534e9C922896fD` |
| XAUUSD resolver | `0xaa99B5424586B68ea89949E7685A0218D506bD5b` |
| XAGUSD resolver | `0x72Ee2614953A8Cd11DaCB377Af30320913B3A5d7` |
| LINKUSD resolver | `0xF6b33DE49eF37EFD2b5912Ec996b2E579983Aa30` |
