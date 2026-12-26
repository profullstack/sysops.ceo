#!/usr/bin/env bun
// Fleet SysOps CLI. `sysops <command>`.
//   sysops modules            list the curriculum modules
//   sysops module <id>        print one module and its lessons
//   sysops books              the three source texts
//   sysops login              sign in with CoinPay (OAuth 2.1 device flow)
//   sysops whoami             show the stored CoinPay day pass
//   sysops serve              run the HTTP API + static site
//   sysops mcp                run the MCP server (stdio)
//   sysops tui                open the terminal reader

import { curriculum, CURRICULUM, BOOKS, VERSION, lessonCount } from "./curriculum.ts";
import { login, loadPass } from "./auth.ts";

const G = "\x1b[38;5;48m", C = "\x1b[38;5;45m", D = "\x1b[2m", B = "\x1b[1m", R = "\x1b[0m";
const [cmd, arg] = process.argv.slice(2);

function modules() {
  console.log(`\n${B}${G}Fleet SysOps${R} ${D}v${VERSION} · ${lessonCount()} lessons${R}\n`);
  for (const m of CURRICULUM) {
    console.log(`${B}${C}${m.id}${R}  ${B}${m.title}${R}`);
    console.log(`${D}${m.blurb}${R}`);
    for (const l of m.lessons) console.log(`  ${G}▸${R} ${l.title} ${D}— ${l.summary}${R}`);
    console.log("");
  }
}

function one(id: string) {
  const m = CURRICULUM.find((x) => x.id === id);
  if (!m) { console.error(`no such module: ${id} (try: ${CURRICULUM.map((x) => x.id).join(", ")})`); process.exit(1); }
  console.log(`\n${B}${C}${m.title}${R}\n${D}${m.blurb}${R}\n`);
  for (const l of m.lessons) console.log(`${G}▸ ${B}${l.title}${R}\n  ${l.summary}\n  ${D}read: ${l.read}${R}\n`);
}

function books() {
  console.log("");
  for (const b of Object.values(BOOKS)) console.log(`${B}${b.title}${R}\n${D}${b.tagline}${R}\n${G}${b.url}${R}\n`);
}

switch (cmd) {
  case "modules": case "ls": modules(); break;
  case "module": case "m": one(arg || ""); break;
  case "books": books(); break;
  case "json": console.log(JSON.stringify(curriculum(), null, 2)); break;
  case "login": {
    try { const p = await login(); console.log(`${G}✓ signed in${R}${p.sub ? ` as ${p.sub}` : ""}. Day pass stored in ~/.config/sysops/pass.json`); }
    catch (e) { console.error(`login failed: ${(e as Error).message}`); process.exit(1); }
    break;
  }
  case "whoami": {
    const p = await loadPass();
    if (!p) { console.log("not signed in — run `sysops login`"); break; }
    console.log(`${G}signed in${R}${p.sub ? ` as ${p.sub}` : ""}\n  obtained: ${p.obtained_at}${p.expires_at ? `\n  expires:  ${p.expires_at}` : ""}`);
    break;
  }
  case "serve": await import("./server.ts"); break;
  case "mcp": await import("./mcp.ts"); break;
  case "tui": await import("./tui.ts"); break;
  default:
    console.log(`sysops — Fleet SysOps curriculum\n\n  sysops modules        list modules\n  sysops module <id>    one module (loop|fleet|economics)\n  sysops books          the source texts\n  sysops json           the whole curriculum as JSON\n  sysops login          sign in with CoinPay (OAuth 2.1 device flow)\n  sysops whoami         show the stored day pass\n  sysops serve          HTTP API + site\n  sysops mcp            MCP server (stdio)\n  sysops tui            terminal reader\n`);
}
