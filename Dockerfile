# sysops.ceo backend: the Hono server serves the static site (web/) AND the
# x402-gated API + MCP endpoint on :3000. dev2's nginx terminates TLS and
# proxies to it. Secrets (X402_*, COINPAY_*) come from the logicsrc vault via
# deploy-app.sh -> app.env, never baked into the image.
FROM oven/bun:1-alpine
WORKDIR /app

COPY package.json bun.lock* ./
RUN bun install

COPY src ./src
COPY web ./web

ENV PORT=3000 HOST=0.0.0.0 NODE_ENV=production
EXPOSE 3000
CMD ["bun", "src/server.ts"]
