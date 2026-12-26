# sysops.ceo — Fleet SysOps

A free education site about **fleet sysops**: one human running a fleet of AI
agents that code, deploy, post and fix software in prod. Built on two books and
a manifesto:

- **Software Engineering in the Agentic Era** — https://profullstack.com/book
- **Run a c0mpute Node** — https://c0mpute.com/book
- **The Fleet SysOps Manifesto** — https://fleetsysops.com/manifesto.md

## Ten targets (house stack)

Written to ship on iOS, Android, macOS, KDE, GNOME, XFCE, PWA, CLI, MCP and API.
The curriculum lives once in `src/curriculum.ts` and every target reads it.

| target | entry |
| --- | --- |
| PWA / static site | `web/` |
| HTTP API (+ x402 gate) | `src/server.ts` → `bun src/server.ts` |
| MCP server (stdio) | `src/mcp.ts` → `sysops mcp` |
| CLI | `src/cli.ts` → `sysops` |
| TUI | `src/tui.ts` → `sysops tui` |
| mobile / desktop | export from the shared core |

## Pay model — agents welcome, pay at the gate

Humans read everything free. The machine-readable curriculum (`/api/curriculum`,
`/mcp`) sits behind an **x402 payment gateway** (`@profullstack/x402-gateway`):

- An agent that calls the API gets `402 Payment Required` with a CoinPay offer.
- It buys a **$1 / day pass**, then presents the signed token in the `x-402` header.
- Humans sign in once with **CoinPay OAuth 2.1** (`POST /api/auth/coinpay/start`,
  or `sysops login` for the device flow); the pass is bound by `sub`.
- The whole site also dogfoods the x402 crawler gateway: training/commercial
  crawlers pay, welcome search crawlers and people pass through free.

## Deploy — entirely on c0mpute

```sh
sh scripts/c0mpute-deploy.sh      # web -> c0mpute hosting, API/MCP -> c0mpute apps
```

Secrets (`X402_SECRET`, `X402_PAY_TO`, `COINPAY_X402_KEY`, `COINPAY_OAUTH_CLIENT_ID`)
come from the vault, never a `.env`. Onboard CoinPay once:

```sh
npx @profullstack/coinpay-onboard site sysops-ceo --webhook https://sysops.ceo/api/coinpay/webhook
```

## Dev

```sh
bun install
bun src/server.ts    # http://localhost:8402
sysops modules       # read the curriculum in the terminal
```
