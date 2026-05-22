# SmartPiggies Revival Backend Result

## Completed

- Added a typed Arbitrum One V1 deployment registry in `src/lib/deployments.ts` with the confirmed SmartPiggies, PiggyCompanion, TruffleToken, DataProvider, and ETH/BTC/XAU/XAG/LINK resolver addresses.
- Made Arbitrum One (`42161`) the only enabled live chain by default.
- Removed zero-address contract fallbacks from backend contract config.
- Added explicit read-only controls:
  - application non-GET HTTP requests are rejected when `READ_ONLY_MODE=true`
  - Socket.IO transport requests remain available on `/socket.io/`
  - startup fails if writes, settlement, or oracle fulfillment flags are enabled
  - no signer or secret configuration was added
- Replaced open CORS/socket defaults with explicit `CORS_ORIGINS` and `SOCKET_ORIGINS`, defaulting to `smartpiggies.com` and `www.smartpiggies.com`.
- Fixed indexer start behavior to use DB sync state, `START_BLOCK`, or `ARBITRUM_V1_DEPLOYMENT_BLOCK`; it no longer silently starts from latest minus 1000.
- Fixed API startup ordering so Fastify listens before the historical Arbitrum watcher begins catch-up indexing.
- Fixed TypeScript/build blockers:
  - added DB singleton accessor used by indexer services
  - fixed watcher export/import mismatch
  - removed undeclared `@fastify/cors` dependency usage
  - fixed viem event selector hashing
  - added DOM lib types required by viem/ox declarations
- Fixed Docker production build with a two-stage image that installs dev dependencies for TypeScript compilation and prunes to production dependencies.
- Added `.gitignore` and `.dockerignore`.
- Removed tracked `node_modules` from the git index.
- Updated `README.md` and `.env.example`.

## Verification

- `npm run typecheck`: passed.
- `npm run build`: passed.
- Deployed container build on Hostinger: passed.
- Public API verification through Traefik:
  - `https://smartpiggies.com/api/health` returns `{"status":"ok", ...}`
  - `https://smartpiggies.com/api/stats` returns zero-count JSON while indexer has no indexed rows yet.

## Remaining Warnings

- Backend container logs show Arbitrum public RPC rate limiting from `https://arb1.arbitrum.io/rpc`; use a dedicated RPC provider before relying on historical indexing.
- Historical V1 catch-up starts near Arbitrum genesis block 489, so indexing may take time even after startup ordering is fixed.
- `npm audit` reports high-severity dependency advisories in the current backend dependency tree.
