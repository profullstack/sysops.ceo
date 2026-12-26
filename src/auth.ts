// CoinPay OAuth 2.1 device-authorization flow for the CLI, plus local pass
// storage. `sysops login` runs this: the sysop approves once in the browser,
// the CLI polls for the token, and every later `sysops` call that hits the
// gated API presents it in the x-402 header.
//
// Pay model: the token is a CoinPay-issued day pass bought for $1 (the x402
// gate on server.ts mints it after payment). Here we only obtain and store it.

import { homedir } from "node:os";
import { join } from "node:path";
import { mkdir, readFile, writeFile } from "node:fs/promises";

const COINPAY = process.env.COINPAY_OAUTH_BASE || "https://coinpay.sh";
const CLIENT_ID = process.env.SYSOPS_CLIENT_ID || "sysops-ceo-cli";
const CONFIG_DIR = join(homedir(), ".config", "sysops");
const PASS_FILE = join(CONFIG_DIR, "pass.json");

export interface StoredPass {
  token: string;
  sub?: string;
  expires_at?: string;
  obtained_at: string;
}

export async function loadPass(): Promise<StoredPass | null> {
  try {
    return JSON.parse(await readFile(PASS_FILE, "utf8"));
  } catch {
    return null;
  }
}

export async function savePass(p: StoredPass): Promise<void> {
  await mkdir(CONFIG_DIR, { recursive: true });
  await writeFile(PASS_FILE, JSON.stringify(p, null, 2), { mode: 0o600 });
}

interface DeviceStart {
  device_code: string;
  user_code: string;
  verification_uri: string;
  verification_uri_complete?: string;
  interval?: number;
  expires_in?: number;
}

/** OAuth 2.1 device authorization (RFC 8628) against CoinPay. */
export async function login(): Promise<StoredPass> {
  const start = await fetch(`${COINPAY}/oauth/device_authorization`, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: CLIENT_ID, scope: "openid payments:create" }),
  });
  if (!start.ok) throw new Error(`CoinPay device start failed: ${start.status} ${await start.text()}`);
  const d = (await start.json()) as DeviceStart;

  console.log(`\n  Open:  ${d.verification_uri_complete || d.verification_uri}`);
  if (!d.verification_uri_complete) console.log(`  Code:  ${d.user_code}`);
  console.log("  Waiting for approval…\n");

  const interval = (d.interval || 5) * 1000;
  const deadline = Date.now() + (d.expires_in || 600) * 1000;
  while (Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, interval));
    const poll = await fetch(`${COINPAY}/oauth/token`, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "urn:ietf:params:oauth:grant-type:device_code",
        device_code: d.device_code,
        client_id: CLIENT_ID,
      }),
    });
    const body = (await poll.json().catch(() => ({}))) as any;
    if (poll.ok && body.access_token) {
      const stored: StoredPass = {
        token: body.access_token,
        sub: body.sub,
        expires_at: body.expires_in ? new Date(Date.now() + body.expires_in * 1000).toISOString() : undefined,
        obtained_at: new Date().toISOString(),
      };
      await savePass(stored);
      return stored;
    }
    if (body.error && body.error !== "authorization_pending" && body.error !== "slow_down") {
      throw new Error(`CoinPay: ${body.error}`);
    }
  }
  throw new Error("device flow timed out");
}
