# sysops.ceo — Fleet SysOps education site · HANDOFF

## Done
- Rebuilt sysops.ceo from a placeholder into a bitchin' Fleet SysOps education
  page (`web/index.html`, `web/app.css`, `web/app.js`, manifest, icon). Dark,
  terminal-green, modern CSS (subgrid cards, corner-shape, scroll-driven reveals,
  all as progressive enhancement). Clearnet footer ("part of the Profullstack
  network") + Profullstack webring row. References both books + the manifesto.
- Ten-target Tavi-stack structure: shared curriculum in `src/curriculum.ts`;
  `src/server.ts` (Hono API + static host), `src/mcp.ts` (MCP stdio),
  `src/cli.ts` (`sysops`), `src/tui.ts`, `src/auth.ts`.
- Pay model: x402 gate (`@profullstack/x402-gateway`) — `/api/curriculum` and
  `/mcp` answer 402 with a $1/day CoinPay offer; pass presented in `x-402`.
  Site also dogfoods the crawler gateway. CoinPay OAuth 2.1: `POST
  /api/auth/coinpay/start` (PKCE) for humans; `sysops login` device flow.
- Verified locally (no deps needed): `bun src/cli.ts modules|json|whoami` all work.
- `scripts/c0mpute-deploy.sh` = web→hosting, API/MCP→apps.

## Blockers
- c0mpute cloud hosting was at its 5-site cap. Removed the stale test site
  `cloud-push-check` (deleting); re-push `sysops-ceo` to cloud once the slot frees.
- `src/server.ts` / `src/mcp.ts` not run locally yet — need `bun install`
  (`@profullstack/x402-gateway`, `hono`, `@hono/node-server`, MCP sdk).

## Next steps
1. Poll `hosting_push_status cloud-push-check` until not_found, then
   `hosting_push name=sysops-ceo` with the `web/` files → live preview URL.
2. `bun install` && `bun src/server.ts`; curl `/` (200), `/api/curriculum` (402).
3. Deploy for real on the domain: `sh scripts/c0mpute-deploy.sh` on apps.buffalo,
   put x402/CoinPay secrets in the vault, run `coinpay-onboard site sysops-ceo`,
   point sysops.ceo DNS at the gateway, verify www 301 → apex.
