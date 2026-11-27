#!/usr/bin/env node
// Copies the help articles from the pq-companion repo (docs/help/*.md, the
// same files the app's built-in Help renders) into src/content/help/, and
// rewrites the app-only bits for the web:
//
//   [text](help:slug#anchor)  ->  [text](/help#slug)   (quickstart -> /quickstart)
//   [text](app:/route)        ->  **text**             (no app to open on the web)
//   ```flow  A | B | C ```    ->  an HTML step diagram (.help-flow)
//
// Files in src/content/help/ that no longer exist upstream are removed.
//
// Usage:
//   node scripts/sync-help.mjs
//   HELP_DIR=/abs/path/to/docs/help node scripts/sync-help.mjs

import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const src = resolve(process.env.HELP_DIR ?? join(here, "../../pq-companion/docs/help"));
const out = resolve(join(here, "../src/content/help"));

function escapeHtml(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function transform(md) {
  return md
    .replace(/\]\(help:quickstart(?:#[^)]*)?\)/g, "](/quickstart)")
    .replace(/\]\(help:([a-z0-9-]+)(?:#[^)]*)?\)/g, "](/help#$1)")
    .replace(/\[([^\]]+)\]\(app:[^)]*\)/g, "**$1**")
    .replace(/```flow\n([\s\S]*?)```/g, (_, body) => {
      const steps = body
        .split("|")
        .map((s) => s.trim())
        .filter(Boolean)
        .map((s) => `<span class="help-flow-step">${escapeHtml(s)}</span>`);
      return `<div class="help-flow">${steps.join('<span class="help-flow-arrow">›</span>')}</div>`;
    });
}

const files = readdirSync(src).filter((f) => f.endsWith(".md"));
if (files.length === 0) {
  console.error(`no help articles in ${src}`);
  process.exit(1);
}

mkdirSync(out, { recursive: true });
for (const f of readdirSync(out)) {
  if (f.endsWith(".md") && !files.includes(f)) rmSync(join(out, f));
}
for (const f of files) {
  writeFileSync(join(out, f), transform(readFileSync(join(src, f), "utf8")));
}
console.log(`wrote ${files.length} help articles`);
