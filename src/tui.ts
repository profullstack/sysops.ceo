#!/usr/bin/env bun
// Fleet SysOps TUI — a scrollable terminal reader for the curriculum.
// Arrow keys / j,k to move modules, q to quit.

import { CURRICULUM, VERSION, lessonCount } from "./curriculum.ts";

const G = "\x1b[38;5;48m", C = "\x1b[38;5;45m", D = "\x1b[2m", B = "\x1b[1m", R = "\x1b[0m";
const CLR = "\x1b[2J\x1b[H";
let i = 0;

function draw() {
  const m = CURRICULUM[i];
  let out = CLR;
  out += `${B}${G} FLEET SYSOPS ${R}${D} v${VERSION} · ${lessonCount()} lessons · module ${i + 1}/${CURRICULUM.length}${R}\n`;
  out += `${D}${"─".repeat(60)}${R}\n\n`;
  out += `${B}${C}${m.title}${R}\n${D}${m.blurb}${R}\n\n`;
  for (const l of m.lessons) out += `${G}▸ ${B}${l.title}${R}\n    ${l.summary}\n    ${D}${l.read}${R}\n\n`;
  out += `${D}${"─".repeat(60)}\n  ↑/k ↓/j  move   ·   q  quit${R}\n`;
  process.stdout.write(out);
}

if (!process.stdin.isTTY) {
  // Non-interactive: print once and exit (pipes, CI).
  for (i = 0; i < CURRICULUM.length; i++) draw();
  process.exit(0);
}

process.stdin.setRawMode?.(true);
process.stdin.resume();
process.stdin.setEncoding("utf8");
draw();
process.stdin.on("data", (key: string) => {
  if (key === "q" || key === "\x03") { process.stdout.write(CLR); process.exit(0); }
  if (key === "j" || key === "\x1b[B") i = Math.min(i + 1, CURRICULUM.length - 1);
  if (key === "k" || key === "\x1b[A") i = Math.max(i - 1, 0);
  draw();
});
