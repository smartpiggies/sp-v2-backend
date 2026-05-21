# SmartPiggies V2 Backend

On-chain event indexer and REST/WebSocket API for the SmartPiggies V2 options protocol.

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
# Fill in contract addresses after deployment
npm run build
npm start
```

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

See `.env.example` for all required variables.
