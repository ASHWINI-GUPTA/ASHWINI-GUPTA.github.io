"use strict";

// phones have no console, so an error before the first message is shown on screen
function showStartError(msg) {
  const box = document.getElementById("thread");
  if (!box || box.querySelector(".msg")) return;
  box.innerHTML = `<div class="error"><h3>This chat didn't start</h3><p></p><p>Please reload the page.</p></div>`;
  box.querySelector("p").textContent = msg;
}
addEventListener("error", (e) => e.message && showStartError(`${e.message} (line ${e.lineno})`));
addEventListener("unhandledrejection", (e) => showStartError(String(e.reason && e.reason.message || e.reason)));

/* ------------------------------------------------------------------
 * Site identity: change these values when you make the site your own.
 * (The rest of the personal details live in index.html and content/.)
 * ------------------------------------------------------------------ */
const SITE = { name: "Ashwini Gupta", first: "Ashwini", avatar: "./assets/images/ag_avatar.png" };

/* ------------------------------------------------------------------
 * Content is plain markdown:  content/README.md  (chat index)
 *                             content/<chat>/README.md  (one per chat)
 * See the how-to comment at the top of content/profile/README.md.
 * ------------------------------------------------------------------ */

const $ = (s) => document.querySelector(s);
const app = $("#app"), thread = $("#thread"), scroller = $("#scroller");
const input = $("#input"), sendBtn = $("#send"), chatListEl = $("#chatList");

const chats = [];           // [{id,title,icon,nodes:{id:{...}}}]
const chatLog = {};         // chatId -> [entries] (not "history": that would hide window.history, which broke Chrome on iOS)
const visited = new Set();
let current = null;         // active chat object
let busy = false;
let skip = false;
let runToken = 0;
let currentRun = Promise.resolve();
const pending = new Set();

/* ---------------------------- markdown ---------------------------- */

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function inline(raw) {
  const codes = [];
  let s = esc(raw).replace(/`([^`]+)`/g, (_, c) => `\u0000${codes.push(c) - 1}\u0000`);
  s = s.replace(/!\[([^\]]*)\]\(((?:https?:\/\/|assets\/)[^)\s]+)\)/g, (_, a, u) =>
    `<img src="${u}" alt="${a}" decoding="async"${/^avatar/i.test(a) ? ' class="avatar-lg"' : /icon/i.test(a) ? ' class="app-icon"' : ' tabindex="0" role="button" title="Tap to enlarge"'}>`);
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => {
    if (/^chat:[\w-]+$/.test(u)) return `<a href="#${u.slice(5)}" data-chat="${u.slice(5)}">${t}</a>`;
    const ext = /^https?:/i.test(u);
    if (!ext && !/^mailto:/i.test(u)) return t;
    return `<a href="${u}"${ext ? ' target="_blank" rel="noopener noreferrer"' : ""}>${t}</a>`;
  });
  s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/(^|[^*\w])\*([^*\n]+)\*(?!\*)/g, "$1<em>$2</em>");
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${codes[i]}</code>`);
}

const IMG_LINE = /^\s*!\[[^\]]*\]\((?:https?:\/\/|assets\/)[^)\s]+\)\s*$/;

function md(src) {
  const lines = src.split("\n");
  let out = "", i = 0;
  while (i < lines.length) {
    const l = lines[i];
    if (!l.trim()) { i++; continue; }
    if (/^```/.test(l)) {
      const buf = []; i++;
      while (i < lines.length && !/^```/.test(lines[i])) buf.push(lines[i++]);
      i++; out += `<pre><code>${esc(buf.join("\n"))}</code></pre>`; continue;
    }
    let m;
    if ((m = l.match(/^(#{1,4})\s+(.*)/))) { out += `<h${m[1].length}>${inline(m[2])}</h${m[1].length}>`; i++; continue; }
    if (/^(-{3,}|\*{3,})\s*$/.test(l)) { out += "<hr>"; i++; continue; }
    if (/^>/.test(l)) {
      const buf = [];
      while (i < lines.length && /^>/.test(lines[i])) buf.push(lines[i++].replace(/^>\s?/, ""));
      out += `<blockquote>${inline(buf.join(" "))}</blockquote>`; continue;
    }
    if (/^\s*([-*]|\d+\.)\s+/.test(l)) {
      const ordered = /^\s*\d+\./.test(l), items = [];
      while (i < lines.length && /^\s*([-*]|\d+\.)\s+/.test(lines[i])) {
        let t = lines[i++].replace(/^\s*([-*]|\d+\.)\s+/, "");
        while (i < lines.length && lines[i].trim() && /^\s{2,}\S/.test(lines[i]) && !/^\s*([-*]|\d+\.)\s+/.test(lines[i])) t += " " + lines[i++].trim();
        items.push(`<li>${inline(t)}</li>`);
      }
      out += `<${ordered ? "ol" : "ul"}>${items.join("")}</${ordered ? "ol" : "ul"}>`; continue;
    }
    if (IMG_LINE.test(l)) {
      // consecutive image-only lines become one swipeable strip (a single one stays a plain image)
      const imgs = [];
      while (i < lines.length && IMG_LINE.test(lines[i])) imgs.push(inline(lines[i++].trim()));
      out += imgs.length > 1 ? `<div class="shots">${imgs.join("")}</div>` : `<p>${imgs[0]}</p>`; continue;
    }
    const buf = [];
    while (i < lines.length && lines[i].trim() && !/^(#{1,4}\s|```|>|\s*([-*]|\d+\.)\s+)/.test(lines[i])) buf.push(lines[i++]);
    out += `<p>${inline(buf.join(" "))}</p>`;
  }
  return out;
}

/* ------------------------- README parsing ------------------------- */

function parseSection(body, chatId) {
  const th = body.match(/<!--\s*thinking:\s*([\s\S]*?)-->/);
  const thinking = th ? th[1].split("|").map((s) => s.trim()).filter(Boolean) : null;
  body = body.replace(/<!--[\s\S]*?-->/g, "");
  const [answer, rest = ""] = body.split(/^###\s+Follow-ups\s*$/im);
  const follow = [];
  rest.split("\n").forEach((ln) => {
    const m = ln.match(/^\s*[-*]\s+\[([^\]]+)\]\(([^)]+)\)/);
    if (!m) return;
    const [target, node] = m[2].startsWith("#") ? [chatId, m[2].slice(1)] : m[2].split("#");
    follow.push({ label: m[1], chat: target || chatId, node: node || null });
  });
  return { md: answer.trim(), follow, thinking };
}

// "---\nkey: value\n---" at the top of a file -> { meta, body }
function parseFront(text) {
  const meta = {};
  const fm = text.match(/^---\n([\s\S]*?)\n---\n?/);
  if (!fm) return { meta, body: text };
  fm[1].split("\n").forEach((l) => { const k = l.match(/^(\w+):\s*(.*)$/); if (k) meta[k[1]] = k[2].trim(); });
  return { meta, body: text.slice(fm[0].length) };
}

function parseReadme(text, id) {
  const raw = text.replace(/\r/g, "");
  const { meta, body } = parseFront(raw);
  const [introRaw, ...rest] = body.split(/^## /m);
  const h1 = introRaw.match(/^#\s+(.*)$/m);
  const chat = { id, title: meta.title || (h1 && h1[1]) || id, icon: meta.icon || "fa-regular fa-comment", raw, focus: null, nodes: {} };
  chat.nodes.start = { id: "start", q: chat.title, ...parseSection(introRaw.replace(/^#\s+.*$/m, ""), id) };
  rest.forEach((sec) => {
    const nl = sec.indexOf("\n");
    const head = (nl < 0 ? sec : sec.slice(0, nl)).trim();
    const idm = head.match(/\{#([\w-]+)\}\s*$/);
    if (!idm) return;
    chat.nodes[idm[1]] = { id: idm[1], q: head.replace(/\s*\{#[\w-]+\}\s*$/, ""), ...parseSection(nl < 0 ? "" : sec.slice(nl + 1), id) };
  });
  return chat;
}

// fetch a text file and refuse anything that is not a real 200, so a hosting 404 page is never shown as content
// a request that stalls (seen on iPhones) is dropped and tried again, so startup can't hang on it
async function fetchText(url, wait = 6000) {
  for (let attempt = 1; ; attempt++) {
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), wait);
    try {
      const res = await fetch(url, { signal: ctl.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.text();
    } catch (err) {
      if (attempt === 3) throw new Error(`${url}: ${ctl.signal.aborted ? "timed out" : err.message}`);
    } finally { clearTimeout(timer); }
  }
}

// optional extra side-panel tabs: content/panel/README.md lists them, one markdown file each
async function loadPanelTabs() {
  try {
    const names = [...(await fetchText("content/panel/README.md")).matchAll(/^\s*[-*]\s+\[[^\]]+\]\(([\w-]+\.md)\)/gm)].map((m) => m[1]);
    const loaded = await Promise.allSettled(names.map(async (f) => {
      const { meta, body } = parseFront((await fetchText(`content/panel/${f}`)).replace(/\r/g, ""));
      const id = f.replace(/\.md$/, "");
      return { id, title: meta.title || id, icon: meta.icon || "fa-regular fa-file", md: body.trim() };
    }));
    return loaded.flatMap((r, i) => (r.status === "fulfilled" ? [r.value] : (console.warn(`Skipping panel tab "${names[i]}":`, r.reason.message), [])));
  } catch { return []; } // the panel tabs are optional
}

async function loadContent() {
  const panel = loadPanelTabs(); // runs alongside the chats instead of after them
  const idx = await fetchText("content/README.md");
  const ids = [...idx.matchAll(/^\s*[-*]\s+\[[^\]]+\]\(([\w-]+)\/README\.md\)/gm)].map((m) => m[1]);
  const results = await Promise.allSettled(ids.map(async (id) => parseReadme(await fetchText(`content/${id}/README.md`), id)));
  const files = [];
  results.forEach((r, i) => (r.status === "fulfilled" ? files.push(r.value) : console.warn(`Skipping chat "${ids[i]}":`, r.reason.message)));
  if (!files.length) throw new Error("No chats could be loaded from content/");
  chats.push(...files);
  files.forEach((c) => (chatLog[c.id] = []));
  panelTabs.push(...(await panel));
}

/* ----------------------------- tokens -----------------------------
   There is no model, so these are playful estimates: about 4 characters per token. */

const CONTEXT = 8000; // the ring's "context window"
const est = (s) => Math.ceil((s || "").length / 4);
const fmtTok = (n) => (n < 1000 ? String(n) : (n / 1000).toFixed(1) + "k");

function chatTokens(chat) {
  let inp = 0, out = 0;
  chatLog[chat.id].forEach((e) => {
    if (e.role === "user") inp += est(e.text);
    else out += est(e.shown ?? e.md) + (e.secs != null && e.thinking ? est(e.thinking.join(" ")) : 0);
  });
  return { inp, out };
}

function syncTokens() {
  if (!current) return;
  const { inp, out } = chatTokens(current), n = inp + out;
  $("#tokN").textContent = fmtTok(n);
  $("#tokRing").style.setProperty("--p", Math.min(1, n / CONTEXT));
  $("#tok").dataset.n = n;
}

/* --------------------------- animation ---------------------------- */

const sleep = (ms) => skip ? Promise.resolve() : new Promise((r) => { const f = () => { pending.delete(f); r(); }; pending.add(f); setTimeout(f, ms); });
function skipNow() { skip = true; [...pending].forEach((f) => f()); }
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* --------------------------- character ---------------------------- */
// The animated avatar (assets/character-animations/web). Two clips: working-thinking while an
// answer is being written, idle the rest of the time. It plays in every .buddy-slot: the sidebar
// card, the phone top bar and the newest answer. The PNG stays underneath as the fallback, so
// reduced motion and data saver simply keep the still photo.
const buddy = (() => {
  const on = !reduced && !(navigator.connection && navigator.connection.saveData);
  const src = (m) => `./assets/character-animations/web/${m}.mp4`;
  let mood = "idle";

  function play(v) {
    if (!v.parentElement) return;   // removed before its frame came up
    if (v.getAttribute("src") !== src(mood)) v.setAttribute("src", src(mood));
    if (v.parentElement.getClientRects().length) v.play().catch(() => {});
    else v.pause();   // a slot hidden by the layout (top bar on desktop, answer avatar on phones)
  }
  // true while answering, false when done
  function working(yes) {
    const m = yes ? "working-thinking" : "idle";
    if (!on || m === mood) return;
    mood = m;
    document.querySelectorAll("video.buddy").forEach(play);
  }
  function attach(slot) {
    if (!on || slot.querySelector("video")) return;
    const v = document.createElement("video");
    v.className = "buddy"; v.muted = true; v.playsInline = true; v.loop = true;
    v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.setAttribute("aria-hidden", "true");
    v.preload = "auto"; v.disablePictureInPicture = true;
    v.addEventListener("playing", () => v.classList.add("on"));   // the photo shows until the first frame
    slot.append(v);
    requestAnimationFrame(() => play(v));   // after the message is in the page
  }
  // only the newest answer's avatar is alive; older ones go back to the photo
  function claim(msg) {
    document.querySelectorAll(".thread .avatar video").forEach((v) => v.remove());
    const slot = msg && msg.querySelector(".avatar");
    if (slot) attach(slot);
  }
  if (on) {
    document.querySelectorAll(".buddy-slot").forEach(attach);
    // crossing the phone breakpoint swaps which slots are visible
    matchMedia("(max-width: 820px)").addEventListener("change", () => document.querySelectorAll("video.buddy").forEach(play));
  }
  return { working, claim };
})();

function nearBottom() { return scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight < 120; }
function toBottom(force) { if (force || nearBottom()) scroller.scrollTop = scroller.scrollHeight; }

function userEl(text) {
  const d = document.createElement("div");
  d.className = "msg user";
  const b = document.createElement("div");
  b.className = "bubble"; b.textContent = text;
  d.append(b); return d;
}

function botEl() {
  const d = document.createElement("div");
  d.className = "msg bot";
  d.innerHTML = `<div class="avatar buddy-slot"><img src="${SITE.avatar}" alt="" /></div>
    <div class="body"><details class="thinking" hidden><summary><i class="fa-solid fa-chevron-right chev"></i><span class="label"></span></summary><ul class="steps"></ul></details>
    <div class="md"></div><div class="tail"></div></div>`;
  return d;
}

function setThought(el, entry, live) {
  const det = el.querySelector(".thinking");
  det.hidden = false; det.classList.toggle("live", live);
  det.querySelector(".label").textContent = live ? "Thinking…" : `Thought for ${entry.secs}s`;
  el.querySelector(".avatar").classList.toggle("busy", live);
}

function stepsHtml(entry, upto, running) {
  return entry.thinking.slice(0, upto).map((s, i) => {
    const run = running && i === upto - 1;
    return `<li class="${run ? "run" : ""}"><i class="fa-solid ${run ? "fa-circle-notch" : "fa-check"}"></i>${esc(s)}</li>`;
  }).join("");
}

// copy text and flash the button's icon into a check mark
function copyText(btn, text) {
  navigator.clipboard && navigator.clipboard.writeText(text).catch(() => {});
  const ic = btn.firstChild; ic.className = "fa-solid fa-check";
  setTimeout(() => (ic.className = "fa-regular fa-copy"), 1200);
}

function tailHtml(el, entry) {
  const tail = el.querySelector(".tail");
  const meta = `≈${est(entry.md) + (entry.thinking ? est(entry.thinking.join(" ")) : 0)} tokens${entry.secs != null ? ` · ${entry.secs}s` : ""}`;
  tail.innerHTML = `<div class="actions"><button type="button" title="Copy" aria-label="Copy"><i class="fa-regular fa-copy"></i></button><span class="meta">${meta}</span></div>`;
  tail.querySelector("button").onclick = (e) => copyText(e.currentTarget, entry.md);
  if (entry.follow.length) {
    const wrap = document.createElement("div");
    wrap.className = "chips";
    wrap.innerHTML = `<div class="chips-label">Follow-ups</div>`;
    entry.follow.forEach((f, i) => {
      const other = f.chat !== entry.chat;
      const b = document.createElement("button");
      b.type = "button"; b.className = "chip"; b.style.animationDelay = i * 70 + "ms";
      const tc = chats.find((c) => c.id === f.chat);
      b.innerHTML = `<i class="${other && !f.node ? "fa-solid fa-arrow-right" : "fa-regular fa-comment"}"></i><span></span>${other ? `<span class="ext">· ${esc(tc ? tc.title : f.chat)}</span>` : ""}`;
      b.querySelector("span").textContent = f.label;
      b.onclick = () => follow(f);
      wrap.append(b);
    });
    tail.append(wrap);
  }
}

function renderStatic(entry) {
  if (entry.role === "user") return userEl(entry.text);
  const el = botEl();
  el.style.animation = "none";
  el.querySelector(".md").innerHTML = md(entry.md);
  if (entry.thinking && entry.thinking.length && entry.secs != null) {
    setThought(el, entry, false);
    el.querySelector(".steps").innerHTML = stepsHtml(entry, entry.thinking.length, false);
  }
  return el;
}

function renderAll() {
  thread.innerHTML = "";
  const h = chatLog[current.id];
  h.forEach((e, i) => {
    const el = renderStatic(e);
    thread.append(el);
    if (i === h.length - 1 && e.role === "bot") tailHtml(el, e);
  });
  buddy.claim([...thread.querySelectorAll(".msg.bot")].pop());
  toBottom(true);
}

// the token meter counts up while the answer streams, then settles on the full text
async function playBot(entry, token) {
  entry.shown = ""; syncTokens();
  try { await playAnswer(entry, token); }
  catch (err) {
    console.error("Answer animation failed", err);
    if (token === runToken) renderAll(); // show the whole answer and its chips anyway
  }
  finally { delete entry.shown; syncTokens(); }
}

async function playAnswer(entry, token) {
  const el = botEl();
  thread.append(el);
  buddy.claim(el);
  const mdEl = el.querySelector(".md"), stepsEl = el.querySelector(".steps");
  const alive = () => token === runToken;
  toBottom(true);
  if (entry.thinking.length) buddy.working(true);   // idle again when the run ends (run())
  if (entry.node) panelFocus(entry.chat, entry.node);   // the README tab shows which section is being read

  // thinking (commands have no steps, so they answer instantly)
  const t0 = performance.now();
  if (!entry.thinking.length) {
    entry.secs = null;
  } else if (!reduced) {
    setThought(el, entry, true);
    const det = el.querySelector(".thinking"); det.open = true;
    for (let n = 1; n <= entry.thinking.length; n++) {
      stepsEl.innerHTML = stepsHtml(entry, n, true);
      toBottom();
      await sleep(480 + Math.random() * 220);
      if (!alive()) return;
    }
    stepsEl.innerHTML = stepsHtml(entry, entry.thinking.length, false);
    entry.secs = Math.max(0.4, (performance.now() - t0) / 1000).toFixed(1);
    setThought(el, entry, false);
    await sleep(220); if (!alive()) return;
    det.open = false;
  } else { entry.secs = "0.0"; }

  // stream
  const toks = entry.md.split(/(!?\[[^\]\n]*\]\([^)\s]*\)|\s+)/); // images and links stay whole while streaming
  const chunk = Math.max(2, Math.ceil(toks.length / 70));
  mdEl.classList.add("cursor");
  for (let i = 0; i < toks.length && !skip && !reduced; i += chunk) {
    entry.shown = toks.slice(0, i + chunk).join("");
    mdEl.innerHTML = md(entry.shown);
    syncTokens();
    toBottom();
    await sleep(24);
    if (!alive()) return;
  }
  mdEl.classList.remove("cursor");
  mdEl.innerHTML = md(entry.md);
  tailHtml(el, entry);
  toBottom(true);
}

/* ---------------------------- actions ----------------------------- */

function run(fn) {
  const token = ++runToken;
  skip = false; busy = true; syncSend();
  // never leaves currentRun rejected: the next chip tap awaits it
  currentRun = (async () => { try { await fn(token); } catch (err) { console.error(err); } finally { if (token === runToken) { busy = false; skip = false; syncSend(); buddy.working(false); } } })();
  return currentRun;
}

function dropChips() { document.querySelectorAll(".chips").forEach((c) => c.remove()); }

function entryFor(chat, node) {
  return { role: "bot", chat: chat.id, node: node.id, md: node.md, follow: node.follow.map((f) => ({ ...f })), thinking: node.thinking || [`Reading content/${chat.id}/README.md`, "Composing answer"], secs: null };
}

function push(chat, e) { chatLog[chat.id].push(e); syncRestart(); syncTokens(); }

async function answer(chat, nodeId, userText) {
  if (chat !== current) selectChat(chat.id, { quiet: true });
  await currentRun;
  const node = chat.nodes[nodeId] || chat.nodes.start;
  dropChips();
  return run(async (token) => {
    if (userText) { push(chat, { role: "user", text: userText }); thread.append(userEl(userText)); toBottom(true); await sleep(250); }
    const e = entryFor(chat, node); push(chat, e);
    await playBot(e, token);
  });
}

function follow(f) {
  const chat = chats.find((c) => c.id === f.chat) || current;
  if (!f.node) {
    if (chat !== current) { location.hash = chat.id; } else answer(chat, "start", f.label);
    return;
  }
  answer(chat, f.node, f.label);
}

function startIntro(chat) {
  const e = entryFor(chat, chat.nodes.start);
  e.thinking = [`Opening content/${chat.id}/README.md`];
  push(chat, e);
  return run((token) => playBot(e, token));
}

/* ------------------- free text: match, else fallback -------------- */

const STOP = new Set("the and for you your are was what how why who can with about tell show have has this that from into any all did does please hey hello hi me my i it its a an of to in on at is do be or as we".split(" "));
const words = (s) => [...new Set(s.toLowerCase().match(/[a-z0-9.#+]+/g) || [])].filter((w) => w.length > 1 && !STOP.has(w)).map((w) => w.replace(/s$/, ""));

function bestMatch(q) {
  const qw = words(q);
  if (!qw.length) return null;
  let best = null, top = 0;
  chats.forEach((c) => Object.values(c.nodes).forEach((n) => {
    const tw = new Set(words(n.q + " " + c.title)), bw = new Set(words(n.md));
    let s = 0;
    qw.forEach((w) => { if (tw.has(w)) s += 3; else if (bw.has(w)) s += 1; });
    if (c === current) s += 0.5;
    if (s > top) { top = s; best = { c, n }; }
  }));
  return top >= 3 ? best : null;
}

async function freeText(text) {
  const hit = bestMatch(text);
  if (hit) return answer(hit.c, hit.n.id, text);
  const chat = current;
  const h = chatLog[chat.id];
  const last = [...h].reverse().find((e) => e.role === "bot");
  const sugg = (last && last.follow.length ? last.follow : chat.nodes.start.follow).map((f) => ({ ...f }));
  dropChips();
  return run(async (token) => {
    push(chat, { role: "user", text }); thread.append(userEl(text)); toBottom(true);
    await sleep(250);
    const e = {
      role: "bot", chat: chat.id, secs: null,
      thinking: ["Searching README files", "No matching section"],
      md: "I'm not connected to an LLM, so I can only answer what's written in my README files. 🙂\n\nTry one of these instead:",
      follow: sugg,
    };
    push(chat, e);
    await playBot(e, token);
  });
}

/* ------------------------------ side panel ------------------------- */

const store = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
};
const panelBody = $("#panelBody"), panelSub = $("#panelSub"), panelTabsEl = $("#panelTabs");
const panelTabs = [{ id: "readme", title: "README", icon: "fa-brands fa-markdown" }];
let tab = "readme", readmeView = "code";
const isOverlay = () => matchMedia("(max-width: 1100px)").matches;

function setPanel(open) {
  app.classList.toggle("panel-open", open);
  if (!isOverlay()) store.set("panel", open ? "1" : "0");
  if (open) renderPanel();
}
const togglePanel = () => setPanel(!app.classList.contains("panel-open"));

/* panel width: drag the handle on its left edge (desktop only), remembered between visits */
const PANEL_W = { def: 420, min: 340, max: 760, keep: 440 };
const panelMax = () => Math.max(PANEL_W.min, Math.min(PANEL_W.max, innerWidth - $(".sidebar").offsetWidth - PANEL_W.keep - 24));
const setPanelW = (w, save) => {
  w = Math.round(Math.min(panelMax(), Math.max(PANEL_W.min, w)));
  document.documentElement.style.setProperty("--panel-w", w + "px");
  $("#panelResize").setAttribute("aria-valuenow", w);
  if (save) store.set("panelw", String(w));
  return w;
};
const curPanelW = () => parseInt(getComputedStyle(document.documentElement).getPropertyValue("--panel-w"), 10) || PANEL_W.def;
(() => {
  const h = $("#panelResize");
  h.setAttribute("aria-valuemin", PANEL_W.min); h.setAttribute("aria-valuemax", PANEL_W.max);
  const saved = parseInt(store.get("panelw"), 10);
  setPanelW(saved || PANEL_W.def);
  let drag = null;
  h.addEventListener("pointerdown", (e) => {
    if (isOverlay()) return;
    try { h.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ }
    drag = { x: e.clientX, w: curPanelW() };
    app.classList.add("resizing"); document.documentElement.classList.add("resizing");
    e.preventDefault();
  });
  h.addEventListener("pointermove", (e) => { if (drag) setPanelW(drag.w + (drag.x - e.clientX)); });
  const end = () => {
    if (!drag) return;
    drag = null;
    app.classList.remove("resizing"); document.documentElement.classList.remove("resizing");
    store.set("panelw", String(curPanelW()));
  };
  h.addEventListener("pointerup", end);
  h.addEventListener("pointercancel", end);
  h.addEventListener("dblclick", () => setPanelW(PANEL_W.def, true));
  h.addEventListener("keydown", (e) => {
    const d = { ArrowLeft: 24, ArrowRight: -24 }[e.key];
    if (d) { e.preventDefault(); setPanelW(curPanelW() + d, true); }
    else if (e.key === "Home") { e.preventDefault(); setPanelW(PANEL_W.min, true); }
    else if (e.key === "End") { e.preventDefault(); setPanelW(PANEL_W.max, true); }
  });
  addEventListener("resize", () => setPanelW(curPanelW())); // keep it inside the window
})();
function openTab(id) { tab = panelTabs.some((t) => t.id === id) ? id : "readme"; setPanel(true); renderPanel(); }

function setSidebar(collapsed) {
  document.documentElement.dataset.sb = collapsed ? "collapsed" : "open";
  store.set("sb", collapsed ? "1" : "0");
  const b = $("#sbToggle");
  b.title = (collapsed ? "Expand" : "Collapse") + " sidebar (Ctrl+B)";
  b.setAttribute("aria-label", b.title);
}
const toggleSidebar = () => {
  if (matchMedia("(max-width: 820px)").matches) return app.classList.remove("open");
  setSidebar(document.documentElement.dataset.sb !== "collapsed");
};

/* the section of the README that holds a given node: [firstLine, endLine) */
function sectionRange(chat, id) {
  if (!id) return [-1, -1];
  const lines = chat.raw.split("\n");
  const a = id === "start" ? 0 : lines.findIndex((l) => l.startsWith("## ") && l.includes(`{#${id}}`));
  if (a < 0) return [-1, -1];
  let b = lines.findIndex((l, i) => i > a && l.startsWith("## "));
  if (b < 0) b = lines.length;
  return [a, b];
}

function codeHtml(chat) {
  const [a, b] = sectionRange(chat, chat.focus);
  let inComment = false;
  return chat.raw.split("\n").map((l, i) => {
    let cls = "";
    if (inComment || /<!--/.test(l)) { cls = "c"; inComment = !/-->/.test(l); }
    else if (/^#{1,6}\s/.test(l)) cls = "h";
    else if (/^---\s*$/.test(l)) cls = "c";
    else if (/^\s*[-*]\s+\[/.test(l)) cls = "l";
    const act = i >= a && i < b;
    return `<div class="ln${act ? " act" : ""}" data-i="${i}"><span class="no">${i + 1}</span><span class="tx ${cls}">${esc(l) || " "}</span></div>`;
  }).join("");
}

function highlightCode(chat, scroll = true) {
  const lines = panelBody.querySelectorAll(".ln");
  if (!lines.length) return;
  const [a, b] = sectionRange(chat, chat.focus);
  lines.forEach((el, i) => { el.classList.toggle("act", i >= a && i < b); el.classList.remove("flash"); });
  void panelBody.offsetWidth; // one reflow restarts the flash animation for every line
  if (a >= 0) for (let i = a; i < Math.min(b, lines.length); i++) lines[i].classList.add("flash");
  if (scroll && a >= 0) panelBody.scrollTo({ top: Math.max(0, lines[a].offsetTop - 48), behavior: reduced ? "auto" : "smooth" });
}

function panelFocus(chatId, nodeId) {
  const chat = chats.find((c) => c.id === chatId);
  if (!chat) return;
  chat.focus = nodeId;
  if (chat === current && app.classList.contains("panel-open") && tab === "readme" && readmeView === "code") highlightCode(chat);
}

const ICON_COLORS = ["blue", "teal", "amber", "violet", "rose", "green", "sky", "orange"]; // see --c-* in chat.css
const iconColor = (n) => `var(--c-${ICON_COLORS[n % ICON_COLORS.length]})`;

function renderPanel() {
  panelTabsEl.innerHTML = "";
  panelTabs.forEach((t, n) => {
    const b = document.createElement("button");
    b.style.setProperty("--tc", iconColor(n));
    b.type = "button"; b.className = "tab" + (t.id === tab ? " on" : ""); b.setAttribute("role", "tab");
    b.setAttribute("aria-selected", t.id === tab);
    b.innerHTML = `<i class="${t.icon}"></i><span>${esc(t.title)}</span>`;
    b.onclick = () => { tab = t.id; renderPanel(); };
    panelTabsEl.append(b);
  });
  panelBody.dataset.tab = tab;
  if (!current) return;
  if (tab === "readme") {
    const file = `content/${current.id}/README.md`;
    panelSub.innerHTML = `<span class="file" title="${file}"><i class="fa-regular fa-file-lines"></i> ${file}</span>
      <span class="seg"><button type="button" data-v="code" class="${readmeView === "code" ? "on" : ""}">Code</button><button type="button" data-v="preview" class="${readmeView === "preview" ? "on" : ""}">Preview</button></span>
      <button type="button" class="icon-btn" id="copyReadme" title="Copy source" aria-label="Copy source"><i class="fa-regular fa-copy"></i></button>`;
    panelSub.querySelectorAll(".seg button").forEach((b) => (b.onclick = () => { readmeView = b.dataset.v; renderPanel(); }));
    $("#copyReadme").onclick = (e) => copyText(e.currentTarget, current.raw);
    if (readmeView === "code") {
      panelBody.classList.remove("pad");
      panelBody.innerHTML = `<div class="code">${codeHtml(current)}</div>`;
      highlightCode(current);
    } else {
      panelBody.classList.add("pad");
      panelBody.innerHTML = `<div class="md">${md(current.raw.replace(/^---\n[\s\S]*?\n---\n?/, "").replace(/<!--[\s\S]*?-->/g, ""))}</div>`;
    }
  } else {
    const t = panelTabs.find((x) => x.id === tab);
    panelSub.innerHTML = "";
    panelBody.classList.add("pad");
    panelBody.innerHTML = `<div class="md">${md(t.md)}</div>`;
    panelBody.scrollTop = 0;
  }
}

/* --------------------------- slash commands ------------------------ */

const COMMANDS = [
  { name: "help", desc: "What I can do and the shortcuts" },
  { name: "clear", args: "[all]", desc: "Restart this chat (or every chat)" },
  { name: "chats", desc: "List all chats" },
  { name: "goto", args: "<chat>", desc: "Jump to a chat", needsArg: true },
  { name: "next", desc: "Go to the next chat" },
  { name: "prev", desc: "Go to the previous chat" },
  { name: "random", desc: "Ask me something random" },
  { name: "theme", args: "[light|dark]", desc: "Switch theme" },
  { name: "copy", desc: "Copy this conversation" },
  { name: "tokens", desc: "How many tokens we've used (it's free)" },
  { name: "panel", args: "[tab]", desc: "Toggle the side panel, or open a tab" },
  { name: "sidebar", desc: "Collapse or expand the left menu" },
];

const chatChips = () => chats.map((c) => ({ label: c.title, chat: c.id, node: null }));

function say(userText, mdText, follow = []) {
  dropChips();
  const chat = current;
  return run(async (token) => {
    push(chat, { role: "user", text: userText }); thread.append(userEl(userText)); toBottom(true);
    await sleep(150);
    const e = { role: "bot", chat: chat.id, md: mdText, follow, thinking: [], secs: null };
    push(chat, e);
    await playBot(e, token);
  });
}

function switchBy(d) {
  const i = chats.indexOf(current);
  location.hash = chats[(i + d + chats.length) % chats.length].id;
}

function findChat(q) {
  q = q.trim().toLowerCase();
  return chats.find((c) => c.id === q) || chats.find((c) => c.title.toLowerCase() === q) ||
    chats.find((c) => (c.id + " " + c.title).toLowerCase().includes(q));
}

async function command(text) {
  const [raw, ...rest] = text.slice(1).trim().split(/\s+/);
  const name = raw.toLowerCase(), arg = rest.join(" ");
  switch (name) {
    case "clear":
      return restartChat(arg.toLowerCase() === "all");
    case "panel": case "readme": {
      const q = (name === "readme" ? "readme" : arg).toLowerCase();
      const t = q && panelTabs.find((x) => x.id === q || x.title.toLowerCase() === q);
      if (t) return openTab(t.id);
      if (q) return say(text, `No panel tab called **${arg}**. Available: ${panelTabs.map((x) => `\`${x.id}\``).join(", ")}.`);
      return togglePanel();
    }
    case "sidebar": return toggleSidebar();
    case "next": return switchBy(1);
    case "prev": case "previous": return switchBy(-1);
    case "goto": case "go": case "open": {
      const c = arg && findChat(arg);
      if (c) { if (c === current) return; location.hash = c.id; return; }
      return say(text, arg ? `I couldn't find a chat called **${arg}**. Here are the ones I have:` : "Which chat? Pick one:", chatChips());
    }
    case "chats":
      return say(text, "Here are all my chats. Tap one to jump in:", chatChips());
    case "theme": {
      const t = ["light", "dark"].includes(arg.toLowerCase()) ? arg.toLowerCase() : document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      setTheme(t, $("#themeBtn"));
      return say(text, `Switched to the **${t}** theme.`);
    }
    case "random": {
      const all = chats.flatMap((c) => Object.values(c.nodes).filter((n) => n.id !== "start").map((n) => ({ c, n })));
      const pick = all[Math.floor(Math.random() * all.length)];
      return answer(pick.c, pick.n.id, text);
    }
    case "copy": {
      const lines = chatLog[current.id].map((e) => (e.role === "user" ? "You: " : `${SITE.first}: `) + (e.text || e.md));
      let ok = true;
      try { await navigator.clipboard.writeText(lines.join("\n\n")); } catch { ok = false; }
      return say(text, ok ? `Copied this conversation (${lines.length} messages) to your clipboard.` : "Couldn't access the clipboard in this browser.");
    }
    case "tokens": {
      const t = chatTokens(current), all = chats.reduce((s, c) => { const x = chatTokens(c); return s + x.inp + x.out; }, 0);
      return say(text, `**Token usage** (estimated, about 4 characters per token)\n\n- This chat: **${(t.inp + t.out).toLocaleString()}** tokens (${t.inp.toLocaleString()} in, ${t.out.toLocaleString()} out)\n- All chats: **${all.toLocaleString()}** tokens\n- Context window: ${CONTEXT.toLocaleString()} tokens. A personal website doesn't need more\n- Cost: **₹0.00**. There is no LLM, so every token is free 🙂`);
    }
    case "help": {
      const list = COMMANDS.map((c) => `- \`/${c.name}${c.args ? " " + c.args : ""}\`: ${c.desc}`).join("\n");
      return say(text, `**Commands**\n\n${list}\n\n**Shortcuts**\n\n- \`↑\` / \`↓\` in the box: scroll through what you asked before\n- \`Alt\` + \`↑\` / \`↓\`: previous / next chat\n- \`Ctrl\` + \`B\`: collapse / expand the left menu\n- \`Ctrl\` + \`.\`: toggle the side panel\n- \`/\`: focus the box and open commands`);
    }
    default:
      return say(text, `Unknown command \`/${raw}\`. Type \`/help\` to see what's available.`);
  }
}

/* menu */
const menu = $("#slashMenu");
let menuItems = [], menuIdx = 0;

function updateMenu() {
  const v = input.value;
  if (menu.hidden && !v.startsWith("/")) return; // nothing to open, nothing to close
  let m, items = [];
  if ((m = v.match(/^\/(\w*)$/))) {
    items = COMMANDS.filter((c) => c.name.startsWith(m[1].toLowerCase())).map((c) => ({
      cmd: "/" + c.name, arg: c.args || "", desc: c.desc, fill: "/" + c.name + (c.needsArg ? " " : ""), exec: !c.needsArg,
    }));
  } else if ((m = v.match(/^\/(goto|go|open)\s+(.*)$/i))) {
    const q = m[2].toLowerCase();
    items = chats.filter((c) => (c.id + " " + c.title).toLowerCase().includes(q)).map((c) => ({
      cmd: c.title, arg: "", desc: "/goto " + c.id, fill: "/goto " + c.id, exec: true,
    }));
  }
  menuItems = items; menuIdx = 0;
  menu.hidden = !items.length;
  menu.innerHTML = "";
  items.forEach((it, i) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "slash-item" + (i === menuIdx ? " sel" : "");
    b.innerHTML = `<span class="cmd">${esc(it.cmd)}</span><span class="arg">${esc(it.arg)}</span><span class="desc">${esc(it.desc)}</span>`;
    b.onmousedown = (e) => { e.preventDefault(); chooseItem(i); };
    menu.append(b);
  });
}

function moveMenu(d) {
  menuIdx = (menuIdx + d + menuItems.length) % menuItems.length;
  [...menu.children].forEach((b, i) => b.classList.toggle("sel", i === menuIdx));
  menu.children[menuIdx].scrollIntoView({ block: "nearest" });
}

function chooseItem(i) {
  const it = menuItems[i];
  if (!it) return;
  input.value = it.fill; autosize(); syncSend();
  if (it.exec) $("#composer").requestSubmit(); else updateMenu();
}

/* ------------------------------ theme ------------------------------ */

// colour the phone's browser bar like the page background (--canvas)
function syncThemeColor() {
  const m = document.querySelector('meta[name="theme-color"]');
  if (m) m.content = getComputedStyle(document.documentElement).getPropertyValue("--canvas").trim();
}

function syncThemeBtn() {
  const b = $("#themeBtn");
  if (!b) return;
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  b.title = b.ariaLabel = `Switch to ${next} theme`;
}

// circular reveal from the button via View Transitions; soft colour fade as the fallback
function setTheme(t, from) {
  const root = document.documentElement;
  if (root.dataset.theme === t) return;
  const apply = () => { root.dataset.theme = t; store.set("theme", t); syncThemeBtn(); syncThemeColor(); };
  if (!document.startViewTransition || reduced) {
    root.classList.add("theme-fade"); apply();
    setTimeout(() => root.classList.remove("theme-fade"), 450);
    return;
  }
  const r = from ? from.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
  const x = r.left + r.width / 2, y = r.top + r.height / 2;
  const rad = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const vt = document.startViewTransition(apply);
  vt.ready.then(() => root.animate(
    { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${rad}px at ${x}px ${y}px)`] },
    { duration: 650, easing: "cubic-bezier(.4, 0, .2, 1)", pseudoElement: "::view-transition-new(root)" }
  )).catch(() => {});
}

/* ------------------------- restart + undo toast -------------------- */

let toastTimer;
function hideToast() {
  const el = $("#toast");
  el.classList.remove("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 220);
}
function toast(msg, undo) {
  const el = $("#toast");
  clearTimeout(toastTimer);
  el.innerHTML = "<span></span>" + (undo ? '<button type="button">Undo</button>' : "");
  el.firstChild.textContent = msg;
  if (undo) el.querySelector("button").onclick = () => { undo(); hideToast(); };
  el.hidden = false;
  requestAnimationFrame(() => el.classList.add("show"));
  toastTimer = setTimeout(hideToast, 6000);
}

// a chat is "fresh" when it holds nothing but the opening message
const isFresh = () => !current || chatLog[current.id].length <= 1;

function syncRestart() {
  const b = $("#resetChat");
  if (!b || !current) return;
  const fresh = isFresh();
  b.classList.toggle("fresh", fresh);
  b.title = fresh ? "Nothing to restart yet" : "Restart this chat";
  b.setAttribute("aria-disabled", fresh);
}

function restartChat(all) {
  const snap = (all ? chats : [current]).map((c) => [c.id, chatLog[c.id]]);
  const b = $("#resetChat");
  b.classList.remove("spin"); void b.offsetWidth; b.classList.add("spin");
  snap.forEach(([id]) => (chatLog[id] = []));
  selectChat(current.id, { force: true });
  toast(all ? "All chats restarted" : `${current.title} chat restarted`, () => {
    snap.forEach(([id, h]) => (chatLog[id] = h));
    selectChat(current.id, { force: true });
  });
}

/* ------------------------------ UI -------------------------------- */

const sent = [];
let histIdx = 0;

function renderSidebar() {
  chatListEl.innerHTML = "";
  chats.forEach((c, n) => {
    const b = document.createElement("button");
    b.type = "button";
    b.style.setProperty("--tc", iconColor(n));
    b.className = "chat-item" + (current && c.id === current.id ? " active" : "") + (visited.has(c.id) ? " visited" : "");
    b.innerHTML = `<i class="${c.icon}"></i><span>${esc(c.title)}</span><span class="badge"></span>`;
    b.onclick = () => { location.hash = c.id; app.classList.remove("open"); };
    chatListEl.append(b);
  });
}

function selectChat(id, opts = {}) {
  const chat = chats.find((c) => c.id === id) || chats[0];
  if (current === chat && !opts.force) return;
  runToken++; skip = true; pending.forEach((f) => f()); busy = false; syncSend(); buddy.working(false);
  current = chat; visited.add(chat.id);
  if (location.hash.slice(1) !== chat.id) window.history.replaceState(null, "", "#" + chat.id);
  $("#topIcon").className = chat.icon;
  $("#topTitle").textContent = chat.title;
  $("#topFile").textContent = `${chat.id}/README.md`;
  document.title = `${chat.title} · ${SITE.name}`;
  renderSidebar();
  if (opts.quiet && !chatLog[chat.id].length) {
    // jumping straight to a specific question: show the greeting without animation
    const e = entryFor(chat, chat.nodes.start);
    e.thinking = [`Opening content/${chat.id}/README.md`]; e.secs = "0.4";
    push(chat, e);
  }
  renderAll();
  const lastRead = [...chatLog[chat.id]].reverse().find((e) => e.role === "bot" && e.node);
  chat.focus = lastRead ? lastRead.node : null;
  if (app.classList.contains("panel-open")) renderPanel();
  if (!chatLog[chat.id].length) startIntro(chat);
  syncRestart(); syncTokens();
}

let sendMode = "";
function syncSend() {
  const has = input.value.trim().length > 0, stop = busy && !has;
  sendBtn.disabled = !busy && !has;
  if ((stop ? "stop" : "send") === sendMode) return; // only touch the DOM when the button changes
  sendMode = stop ? "stop" : "send";
  sendBtn.classList.toggle("stop", stop);
  sendBtn.innerHTML = stop ? '<i class="fa-solid fa-stop"></i>' : '<i class="fa-solid fa-arrow-up"></i>';
  sendBtn.setAttribute("aria-label", stop ? "Stop" : "Send");
}

function autosize() { input.style.height = "auto"; input.style.height = Math.min(input.scrollHeight, 160) + "px"; }

$("#composer").addEventListener("submit", async (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (busy && !text) return skipNow();
  if (!text) return;
  input.value = ""; autosize(); updateMenu();
  if (sent[sent.length - 1] !== text) sent.push(text);
  histIdx = sent.length;
  if (busy) { skipNow(); await currentRun; }
  syncSend();
  if (text.startsWith("/")) command(text); else freeText(text);
});
input.addEventListener("input", () => { autosize(); syncSend(); updateMenu(); });
input.addEventListener("blur", () => { menu.hidden = true; });

/* ---- phone niceties ---- */
const phone = matchMedia("(max-width: 820px)");
const setPlaceholder = () => (input.placeholder = phone.matches ? "Ask, or tap / for commands" : "Ask something, or type / for commands…");
setPlaceholder(); phone.addEventListener("change", setPlaceholder);
// "/" button: the touch way to open the command menu
$("#slashBtn").addEventListener("mousedown", (e) => e.preventDefault());
$("#slashBtn").addEventListener("click", () => {
  if (!input.value.startsWith("/")) input.value = "/";
  input.focus(); autosize(); syncSend(); updateMenu();
});
// keep the latest message visible when the on-screen keyboard opens
input.addEventListener("focus", () => { if (phone.matches) setTimeout(() => toBottom(true), 300); });
if (window.visualViewport) visualViewport.addEventListener("resize", () => { if (phone.matches && document.activeElement === input) toBottom(true); });
// swipe: from the left edge opens the menu, swipe back to close; the panel mirrors it from the right
let sx = 0, sy = 0;
document.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
document.addEventListener("touchend", (e) => {
  if (!phone.matches || e.target.closest && e.target.closest(".code, pre, .tabs, textarea")) return;
  const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
  if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 1.6) return;
  const panelOpen = app.classList.contains("panel-open"), menuOpen = app.classList.contains("open");
  if (dx > 0 && panelOpen) setPanel(false);
  else if (dx < 0 && menuOpen) app.classList.remove("open");
  else if (dx > 0 && sx < 32 && !menuOpen && !panelOpen) app.classList.add("open");
  else if (dx < 0 && sx > innerWidth - 32 && !menuOpen && !panelOpen) setPanel(true);
}, { passive: true });
input.addEventListener("keydown", (e) => {
  if (!menu.hidden && menuItems.length) {
    if (e.key === "ArrowDown") { e.preventDefault(); return moveMenu(1); }
    if (e.key === "ArrowUp") { e.preventDefault(); return moveMenu(-1); }
    if (e.key === "Enter" || e.key === "Tab") { e.preventDefault(); return chooseItem(menuIdx); }
    if (e.key === "Escape") { e.preventDefault(); menu.hidden = true; return; }
  }
  if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); return $("#composer").requestSubmit(); }
  // ↑/↓ recalls earlier messages, only when the box is empty or showing a recalled one (never clobbers a draft)
  if (input.value === "" || input.value === sent[histIdx]) {
    if (e.key === "ArrowUp" && !e.altKey && histIdx > 0) { e.preventDefault(); histIdx--; input.value = sent[histIdx]; autosize(); syncSend(); updateMenu(); }
    else if (e.key === "ArrowDown" && !e.altKey && histIdx < sent.length) {
      e.preventDefault(); histIdx++; input.value = sent[histIdx] || ""; autosize(); syncSend(); updateMenu();
    }
  }
});
document.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b") { e.preventDefault(); toggleSidebar(); }
  else if ((e.ctrlKey || e.metaKey) && e.key === ".") { e.preventDefault(); togglePanel(); }
  else if (e.key === "Escape" && isOverlay() && app.classList.contains("panel-open") && menu.hidden) setPanel(false);
  else if (e.altKey && (e.key === "ArrowUp" || e.key === "ArrowDown")) { e.preventDefault(); switchBy(e.key === "ArrowDown" ? 1 : -1); }
  else if (e.key === "/" && !/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName) && !e.ctrlKey && !e.metaKey) { input.focus(); }
});

$("#resetChat").onclick = () => {
  if (isFresh()) return;
  restartChat(false);
  app.classList.remove("open");
};
$("#menuBtn").onclick = () => app.classList.add("open");
$("#scrim").onclick = () => { app.classList.remove("open"); if (isOverlay()) app.classList.remove("panel-open"); };
$("#sbToggle").onclick = toggleSidebar;
$("#panelBtn").onclick = togglePanel;
$("#tok").onclick = () => toast(`~${Number($("#tok").dataset.n || 0).toLocaleString()} tokens in this chat · ₹0.00, because there is no LLM 😄`);
$("#panelClose").onclick = () => setPanel(false);
// links like [text](chat:contact) inside answers and panel tabs switch chats
document.addEventListener("click", (e) => {
  const a = e.target.closest("a[data-chat]");
  if (!a) return;
  e.preventDefault();
  location.hash = a.dataset.chat;
  if (isOverlay()) app.classList.remove("panel-open");
});
$("#themeBtn").onclick = () => setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark", $("#themeBtn"));
addEventListener("hashchange", () => selectChat(location.hash.slice(1)));

/* ---------------------------- image viewer ----------------------------
   Tap an image in an answer to open it full screen: pinch, wheel, double-tap or +/- to zoom,
   drag to pan, swipe or arrow keys to move between the images of the same set, Esc to close. */

const lb = (() => {
  const el = document.createElement("div");
  el.className = "lb";
  el.hidden = true;
  el.setAttribute("role", "dialog");
  el.setAttribute("aria-modal", "true");
  el.setAttribute("aria-label", "Image viewer");
  el.innerHTML = `
    <div class="lb-stage"><img class="lb-img" alt="" draggable="false"></div>
    <div class="lb-top"><span class="lb-count"></span>
      <span class="lb-tools">
        <button type="button" data-a="out" aria-label="Zoom out"><i class="fa-solid fa-minus"></i></button>
        <button type="button" data-a="in" aria-label="Zoom in"><i class="fa-solid fa-plus"></i></button>
        <button type="button" data-a="close" aria-label="Close"><i class="fa-solid fa-xmark"></i></button>
      </span></div>
    <button type="button" class="lb-nav lb-prev" data-a="prev" aria-label="Previous image"><i class="fa-solid fa-chevron-left"></i></button>
    <button type="button" class="lb-nav lb-next" data-a="next" aria-label="Next image"><i class="fa-solid fa-chevron-right"></i></button>
    <div class="lb-cap"></div>`;
  document.body.appendChild(el);
  const stage = el.querySelector(".lb-stage"), img = el.querySelector(".lb-img"), count = el.querySelector(".lb-count"), cap = el.querySelector(".lb-cap");
  let set = [], idx = 0, scale = 1, tx = 0, ty = 0, opener = null;
  const MAX = 5;
  const ptrs = new Map();
  let pinch = null, drag = null, lastTap = 0;

  const apply = (anim) => {
    img.style.transition = anim ? "transform .2s ease" : "none";
    img.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`;
    el.classList.toggle("zoomed", scale > 1.01);
  };
  const clamp = () => {
    const r = img.getBoundingClientRect(); // already includes the current scale
    // the image may be smaller than the screen, so allow panning until its edge reaches the resting frame
    const mx = Math.max(0, (r.width - r.width / scale) / 2, (r.width - stage.clientWidth) / 2);
    const my = Math.max(0, (r.height - r.height / scale) / 2, (r.height - stage.clientHeight) / 2);
    tx = Math.min(mx, Math.max(-mx, tx)); ty = Math.min(my, Math.max(-my, ty));
  };
  const zoomAt = (next, cx, cy) => {
    next = Math.min(MAX, Math.max(1, next));
    const k = next / scale;
    tx = cx - (cx - tx) * k; ty = cy - (cy - ty) * k; scale = next;
    if (scale === 1) { tx = 0; ty = 0; }
    apply(false); clamp(); apply(false);
  };
  const rel = (e) => { const r = stage.getBoundingClientRect(); return [e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2)]; };
  const reset = () => { scale = 1; tx = 0; ty = 0; apply(true); };

  const show = (n) => {
    idx = (n + set.length) % set.length;
    const it = set[idx];
    scale = 1; tx = 0; ty = 0; apply(false);
    img.src = it.src; img.alt = it.alt;
    count.textContent = set.length > 1 ? `${idx + 1} / ${set.length}` : "";
    cap.textContent = it.alt;
    el.classList.toggle("single", set.length < 2);
    set.length > 1 && [set[(idx + 1) % set.length], set[(idx - 1 + set.length) % set.length]].forEach((s) => { new Image().src = s.src; });
  };
  const open = (target) => {
    const group = target.closest(".shots");
    const nodes = group ? [...group.querySelectorAll("img")] : [target];
    set = nodes.map((n) => ({ src: n.currentSrc || n.src, alt: n.alt }));
    opener = target;
    el.hidden = false;
    requestAnimationFrame(() => el.classList.add("on"));
    show(nodes.indexOf(target));
    el.querySelector('[data-a="close"]').focus({ preventScroll: true });
  };
  const close = () => {
    if (el.hidden) return;
    el.classList.remove("on");
    setTimeout(() => { el.hidden = true; img.removeAttribute("src"); }, 160);
    opener && opener.focus && opener.focus({ preventScroll: true });
  };
  const step = (d) => set.length > 1 && show(idx + d);

  el.addEventListener("click", (e) => {
    const b = e.target.closest("[data-a]");
    if (!b) return;
    const a = b.dataset.a;
    if (a === "close") close();
    else if (a === "prev") step(-1);
    else if (a === "next") step(1);
    else if (a === "in") zoomAt(scale * 1.6, 0, 0);
    else if (a === "out") zoomAt(scale / 1.6, 0, 0);
  });

  stage.addEventListener("wheel", (e) => { e.preventDefault(); const [cx, cy] = rel(e); zoomAt(scale * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.002)), cx, cy); }, { passive: false });

  stage.addEventListener("pointerdown", (e) => {
    try { stage.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ }
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (ptrs.size === 2) {
      const [a, b] = [...ptrs.values()];
      pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), s: scale };
      drag = null;
    } else {
      drag = { x: e.clientX, y: e.clientY, tx, ty, t: Date.now(), moved: false };
    }
  });
  stage.addEventListener("pointermove", (e) => {
    if (!ptrs.has(e.pointerId)) return;
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch && ptrs.size === 2) {
      const [a, b] = [...ptrs.values()], r = stage.getBoundingClientRect();
      const cx = (a.x + b.x) / 2 - (r.left + r.width / 2), cy = (a.y + b.y) / 2 - (r.top + r.height / 2);
      zoomAt(pinch.s * (Math.hypot(a.x - b.x, a.y - b.y) / pinch.d), cx, cy);
    } else if (drag) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 6) drag.moved = true;
      tx = drag.tx + dx; ty = scale > 1 ? drag.ty + dy : dy * 0.6;
      if (scale > 1) { apply(false); clamp(); }
      apply(false);
    }
  });
  const end = (e) => {
    if (!ptrs.has(e.pointerId)) return;
    ptrs.delete(e.pointerId);
    if (pinch) { if (ptrs.size < 2) { pinch = null; if (scale < 1.05) reset(); } return; }
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y, d = drag;
    drag = null;
    if (!d.moved && Date.now() - d.t < 300) {
      // a tap: double-tap toggles zoom, a tap on the dark backdrop closes
      const now = Date.now();
      if (e.target !== img && scale === 1) return close();
      if (now - lastTap < 320) { lastTap = 0; const [cx, cy] = rel(e); scale > 1 ? reset() : zoomAt(2.5, cx, cy); }
      else lastTap = now;
      return;
    }
    if (scale === 1) {
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) { step(dx < 0 ? 1 : -1); return; }
      if (dy > 110) return close();
      tx = 0; ty = 0; apply(true);
    }
  };
  stage.addEventListener("pointerup", end);
  stage.addEventListener("pointercancel", end);

  // keep touches and keys inside the viewer so the sidebar swipe and shortcuts stay quiet
  ["touchstart", "touchend", "touchmove"].forEach((t) => el.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
  window.addEventListener("keydown", (e) => {
    if (el.hidden) return;
    const k = e.key;
    if (k === "Tab") { e.preventDefault(); return; }
    if (k === "Escape") close();
    else if (k === "ArrowRight") step(1);
    else if (k === "ArrowLeft") step(-1);
    else if (k === "+" || k === "=") zoomAt(scale * 1.6, 0, 0);
    else if (k === "-" || k === "_") zoomAt(scale / 1.6, 0, 0);
    else if (k === "0") reset();
    e.stopImmediatePropagation(); e.preventDefault();
  }, true);
  addEventListener("hashchange", close);
  addEventListener("resize", () => { if (!el.hidden) { clamp(); apply(false); } });

  // open from any image inside an answer (not the avatar or app icon)
  document.addEventListener("click", (e) => {
    const t = e.target.closest && e.target.closest(".md img:not(.avatar-lg):not(.app-icon)");
    if (t) { e.preventDefault(); open(t); }
  });
  document.addEventListener("keydown", (e) => {
    const t = e.target;
    if ((e.key === "Enter" || e.key === " ") && t.matches && t.matches(".md img[tabindex]")) { e.preventDefault(); open(t); }
  });
  return { open, close };
})();

/* ------------------------------ boot ------------------------------ */

(async function boot() {
  thread.innerHTML = `<div class="error"><p>Loading…</p></div>`;
  try {
    await loadContent();
  } catch (err) {
    console.error(err);
    thread.innerHTML = `<div class="error"><h3>Couldn't load the README files</h3><p>This page reads <code>content/*/README.md</code> with <code>fetch</code>. Two usual causes: you opened <code>index.html</code> directly (serve the folder instead, e.g. <code>python -m http.server</code>), or the site is on GitHub Pages without a <code>.nojekyll</code> file, which makes Jekyll rename the markdown files.</p><p><code>${esc(err.message)}</code></p></div>`;
    return;
  }
  setSidebar(document.documentElement.dataset.sb === "collapsed");
  syncThemeBtn(); syncThemeColor();
  // wide screens start with the panel open (unless it was closed last time); small ones keep it tucked away
  if (innerWidth > 1100 && store.get("panel") !== "0") app.classList.add("panel-open");
  selectChat(location.hash.slice(1) || chats[0].id, { force: true });
})();
