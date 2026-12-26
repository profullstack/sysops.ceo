#!/usr/bin/env bash
# Deploy sysops.ceo on c0mpute — the house stack, entirely on the network.
#
#   PWA + static site -> c0mpute hosting
#   API + MCP (x402 gate) -> c0mpute apps
#
# Run on the machine that should publish (apps.buffalo / vienna2). Idempotent.
set -euo pipefail

NAME="sysops-ceo"
PORT="${PORT:-8402}"
HERE="$(cd "$(dirname "$0")/.." && pwd)"

echo "==> static site -> c0mpute hosting"
c0mpute hosting publish "$HERE/web" --name "$NAME"

echo "==> API + MCP (x402 gate) -> c0mpute apps"
# Secrets come from the vault, never a .env (God Mode, rotated):
#   X402_SECRET / COINPAY_X402_KEY  — signs & verifies day passes
#   X402_PAY_TO                     — EVM address that receives USDC
#   COINPAY_OAUTH_CLIENT_ID         — CoinPay OAuth 2.1 client for human sign-in
c0mpute apps deploy "$HERE" --name "$NAME" --port "$PORT" --cmd "bun src/server.ts"

echo "==> done. Point sysops.ceo at the gateway, then verify:"
echo "    curl -sI https://sysops.ceo/ | head -3           # 200, served free"
echo "    curl -s  https://sysops.ceo/api/curriculum | head # 402 until a pass is presented"
echo "    curl -sI https://www.sysops.ceo/ | head -3       # 301 -> https://sysops.ceo/"
