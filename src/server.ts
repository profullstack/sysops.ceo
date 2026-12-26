// sysops.ceo HTTP API + static host.
//
// - Serves the education site (web/) to humans, free.
// - Dogfoods the x402 crawler gateway across the whole site (we teach it).
// - Gates the machine-readable curriculum (/api/curriculum, /mcp) so agents
//   pay a CoinPay day pass — "agents welcome, pay at the gate".
// - Starts the CoinPay OAuth 2.1 (PKCE) flow for human sign-in.

import { Hono } from "hono";
import { serveStatic } from "hono/bun";
import { createGateway, robotsTxt } from "@profullstack/x402-gateway";
import { x402Gateway } from "@profullstack/x402-gateway/hono";
import { curriculum, lessonCount } from "./curriculum.ts";
import { hasPass, paymentRequired, gateConfigured } from "./gate.ts";

const env = (n: string) => process.env[n];
const SITE_URL = env("SITE_URL") || "https://sysops.ceo";
const PORT = Number(env("PORT") || 8402);

// The dogfood gateway: meters commercial / training crawlers site-wide. The
// pages stay free for people and for welcome search crawlers.
const gateway = createGateway({
  siteUrl: SITE_URL,
  siteName: "Fleet SysOps",
  coinpay: { apiKey: env("COINPAY_X402_KEY") || env("COINPAY_API_KEY") },
  payTo: env("X402_PAY_TO") || env("CRAWL_PAY_TO"),
  contact: "mailto:sysop@sysops.ceo",
  openPaths: ["/", "/app.css", "/app.js", "/manifest.webmanifest", "/icons/"],
});

const app = new Hono();

// Crawler metering first (welcome crawlers and humans pass through).
app.use("*", x402Gateway(gateway));

app.get("/robots.txt", (c) =>
  c.text(robotsTxt({ siteUrl: SITE_URL }), 200, { "content-type": "text/plain" }),
);

app.get("/healthz", (c) =>
  c.json({ ok: true, lessons: lessonCount(), gate: gateConfigured ? "live" : "open" }),
);

// --- the paid, machine-readable curriculum -------------------------------
async function serveCurriculum(c: any) {
  const req = c.req.raw as Request;
  if (gateConfigured && !(await hasPass(req))) return paymentRequired("/api/curriculum");
  return c.json(curriculum());
}
app.get("/api/curriculum", serveCurriculum);
app.get("/api/curriculum/:module", async (c) => {
  const req = c.req.raw as Request;
  if (gateConfigured && !(await hasPass(req))) return paymentRequired(c.req.path);
  const mod = curriculum().modules.find((m) => m.id === c.req.param("module"));
  return mod ? c.json(mod) : c.json({ error: "not_found" }, 404);
});

// --- MCP: tool manifest + connect info (gated like the API) --------------
const MCP_TOOLS = [
  { name: "curriculum", description: "The whole Fleet SysOps curriculum as JSON." },
  { name: "list_modules", description: "List the curriculum modules." },
  { name: "get_module", description: "One module and its lessons by id (loop|fleet|economics)." },
  { name: "books", description: "The three source texts and where to read them." },
];
app.get("/mcp", async (c) => {
  const req = c.req.raw as Request;
  if (gateConfigured && !(await hasPass(req))) return paymentRequired("/mcp");
  return c.json({
    name: "sysops-ceo",
    description: "Fleet SysOps curriculum as MCP tools.",
    transport: { stdio: "npx -y @profullstack/sysops-ceo mcp" },
    tools: MCP_TOOLS,
  });
});

// --- human sign-in: CoinPay OAuth 2.1 (PKCE) start -----------------------
app.post("/api/auth/coinpay/start", (c) => {
  const clientId = env("COINPAY_OAUTH_CLIENT_ID");
  const base = env("COINPAY_OAUTH_BASE") || "https://coinpay.sh";
  if (!clientId) {
    return c.json(
      { error: "auth_unconfigured", message: "CoinPay OAuth client not set on this deploy." },
      501,
    );
  }
  // Minimal, stateless PKCE start. (Verifier is stored client-side / in session
  // by the finish handler in a full deploy.)
  const verifier = crypto.randomUUID().replace(/-/g, "") + crypto.randomUUID().replace(/-/g, "");
  const params = new URLSearchParams({
    response_type: "code",
    client_id: clientId,
    redirect_uri: `${SITE_URL}/api/auth/coinpay/callback`,
    scope: "openid profile payments:create",
    state: crypto.randomUUID(),
  });
  return c.json({ authorize_url: `${base}/oauth/authorize?${params}`, code_verifier: verifier });
});

// Static site (humans). Everything above already answered the API + auth.
app.use("/*", serveStatic({ root: "./web" }));
app.get("*", serveStatic({ path: "./web/index.html" }));

const server = Bun.serve({ port: PORT, fetch: app.fetch });
console.log(`sysops.ceo listening on :${server.port} — gate ${gateConfigured ? "LIVE" : "open"}`);
