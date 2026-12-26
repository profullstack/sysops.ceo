// x402 auth gate for the machine-readable surface (/api, /mcp).
//
// Humans read the pages for free. An agent that wants the curriculum as data
// buys a $1 day pass with CoinPay and presents a signed token in the x-402
// header on every call. This wraps @profullstack/x402-gateway's primitives so
// the same gate protects both the HTTP API and the MCP server.

import { buildOffer, readPass, paymentRequiredHeader } from "@profullstack/x402-gateway";

const env = (name: string) => process.env[name];

export const PASS_HEADER = "x-402";
const SITE_URL = env("SITE_URL") || "https://sysops.ceo";
const PRICE_CENTS = Number(env("X402_PRICE_CENTS") || 100); // $1.00 / day
// Secret that signs/verifies passes; falls back to the CoinPay key.
const SECRET = env("X402_SECRET") || env("COINPAY_X402_KEY") || env("COINPAY_API_KEY") || "";
const PAY_TO = env("X402_PAY_TO") || env("CRAWL_PAY_TO") || "";

export function passFrom(req: Request): string | null {
  const h = req.headers.get(PASS_HEADER)?.trim();
  if (h) return h;
  const auth = req.headers.get("authorization") ?? "";
  const m = /^Bearer\s+(.+)$/i.exec(auth);
  return m ? m[1].trim() : null;
}

export async function hasPass(req: Request): Promise<boolean> {
  const token = passFrom(req);
  if (!SECRET || !token) return false;
  try {
    return Boolean(await readPass(token, { secret: SECRET }));
  } catch {
    return false;
  }
}

/** A 402: an on-chain x402 offer when a payTo is set, and always the CoinPay
 *  hosted-checkout buy URL so a buyer can pay without an on-chain wallet. */
export function paymentRequired(resource: string): Response {
  const headers = new Headers({
    "content-type": "application/json",
    "cache-control": "no-store",
    "x-402-pay-to": PAY_TO || "coinpay:sysops.ceo",
    "x-402-price": `$${(PRICE_CENTS / 100).toFixed(2)} / day pass`,
  });
  let offer: unknown = null;
  if (PAY_TO) {
    offer = buildOffer({
      payTo: PAY_TO,
      priceCents: PRICE_CENTS,
      resource: `${SITE_URL}${resource}`,
      description: "Fleet SysOps curriculum — day pass",
    });
    headers.set("x-402", paymentRequiredHeader(offer as any, { url: `${SITE_URL}${resource}` }));
  }
  return new Response(
    JSON.stringify({
      error: "payment_required",
      message:
        "This machine-readable endpoint needs a day pass. Humans read everything free at https://sysops.ceo/. Buy a $1 day pass with CoinPay, then present the token in the x-402 header.",
      buy: `${SITE_URL}/crawl`,
      price: `$${(PRICE_CENTS / 100).toFixed(2)} / day`,
      offer,
    }),
    { status: 402, headers },
  );
}

// The gate is live once we can sign/verify passes — CoinPay's key does both,
// and the CoinPay hosted checkout sells the pass even without an on-chain payTo.
export const gateConfigured = Boolean(SECRET);
