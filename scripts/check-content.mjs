#!/usr/bin/env node
// Sanity-checks everything under content/ so a broken link or duplicate id is
// caught before it reaches the browser.   Usage:  node scripts/check-content.mjs
import { readFileSync, existsSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(join(root, p), "utf8").replace(/\r/g, "");
const errors = [], warnings = [];
const err = (m) => errors.push(m), warn = (m) => warnings.push(m);

// 1. chat index
const index = read("content/README.md");
const chatIds = [...index.matchAll(/^\s*[-*]\s+\[[^\]]+\]\(([\w-]+)\/README\.md\)/gm)].map((m) => m[1]);
if (!chatIds.length) err("content/README.md lists no chats. Expected lines like: - [Profile](profile/README.md)");
if (new Set(chatIds).size !== chatIds.length) err("content/README.md lists the same chat twice");

// 2. each chat
const chats = {};
for (const id of chatIds) {
  const path = `content/${id}/README.md`;
  if (!existsSync(join(root, path))) { err(`${path} is listed in content/README.md but does not exist`); continue; }
  const text = read(path).replace(/^---\n[\s\S]*?\n---\n?/, "");
  if (!/^---\n[\s\S]*?\btitle:/.test(read(path))) warn(`${path}: no "title:" in the front matter (the folder name will be used)`);
  checkImages(path, text);
  const nodes = { start: { follow: [], at: path } };
  const [intro, ...sections] = text.split(/^## /m);
  nodes.start.follow = followUps(intro, id, path);
  for (const sec of sections) {
    const head = sec.split("\n")[0].trim();
    const m = head.match(/\{#([\w-]+)\}\s*$/);
    if (!m) { warn(`${path}: heading "## ${head}" has no {#id}, so it is ignored`); continue; }
    if (m[1] === "start") err(`${path}: {#start} is reserved for the opening message`);
    if (nodes[m[1]]) err(`${path}: duplicate id {#${m[1]}}`);
    nodes[m[1]] = { follow: followUps(sec, id, path), at: path };
    if (!/\S/.test(sec.split("\n").slice(1).join("\n").replace(/<!--[\s\S]*?-->/g, "").replace(/^###\s+Follow-ups[\s\S]*/im, "")))
      warn(`${path}: {#${m[1]}} has an empty answer`);
  }
  chats[id] = nodes;
}

// every local image must exist; very large ones slow the site down on phones
function checkImages(from, text) {
  for (const m of text.matchAll(/!\[[^\]]*\]\((assets\/[^)\s]+)\)/g)) {
    const f = join(root, m[1]);
    if (!existsSync(f)) err(`${from}: image ${m[1]} not found`);
    else if (statSync(f).size > 150 * 1024) warn(`${from}: image ${m[1]} is ${Math.round(statSync(f).size / 1024)} KB. Resize it (about 720px wide, WebP) so phones load it quickly`);
  }
}

function followUps(block, chat, path) {
  const after = block.replace(/<!--[\s\S]*?-->/g, "").split(/^###\s+Follow-ups\s*$/im)[1] || "";
  return after.split("\n").flatMap((ln) => {
    const m = ln.match(/^\s*[-*]\s+\[([^\]]+)\]\(([^)]+)\)/);
    if (!m) return [];
    const [c, n] = m[2].startsWith("#") ? [chat, m[2].slice(1)] : m[2].split("#");
    return [{ label: m[1], chat: c || chat, node: n || null, path }];
  });
}

// 3. every follow-up must land somewhere
for (const [id, nodes] of Object.entries(chats))
  for (const node of Object.values(nodes))
    for (const f of node.follow) {
      if (!chats[f.chat]) err(`${f.path}: follow-up "${f.label}" points to unknown chat "${f.chat}"`);
      else if (f.node && !chats[f.chat][f.node]) err(`${f.path}: follow-up "${f.label}" points to missing id "${f.chat}#${f.node}"`);
    }

// 4. side panel tabs (optional)
if (existsSync(join(root, "content/panel/README.md"))) {
  const files = [...read("content/panel/README.md").matchAll(/^\s*[-*]\s+\[[^\]]+\]\(([\w-]+\.md)\)/gm)].map((m) => m[1]);
  for (const f of files) {
    const path = `content/panel/${f}`;
    if (!existsSync(join(root, path))) { err(`${path} is listed in content/panel/README.md but does not exist`); continue; }
    for (const m of read(path).matchAll(/\]\(chat:([\w-]+)\)/g)) if (!chats[m[1]]) err(`${path}: link to unknown chat "chat:${m[1]}"`);
    checkImages(path, read(path));
  }
}

// 5. things people forget when making the site their own
const html = read("index.html");
for (const m of html.matchAll(/(?:src|href)="\.\/(assets\/[^"]+)"/g)) if (!existsSync(join(root, m[1]))) err(`index.html references ${m[1]}, which does not exist`);
if (!existsSync(join(root, ".nojekyll")))
  err(".nojekyll is missing. On GitHub Pages, Jekyll turns every .md file that has front matter into .html, so the site would 404 on its own content. Create an empty file named .nojekyll in the repo root.");
if (existsSync(join(root, "CNAME"))) warn(`CNAME is present (${read("CNAME").trim()}). Delete it or change it if this is not your domain.`);

for (const w of warnings) console.log("warn  " + w);
for (const e of errors) console.log("ERROR " + e);
console.log(`\n${chatIds.length} chats, ${Object.values(chats).reduce((n, c) => n + Object.keys(c).length, 0)} nodes checked: ${errors.length} error(s), ${warnings.length} warning(s)`);
process.exit(errors.length ? 1 : 0);
