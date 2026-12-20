# A website you talk to

My personal site, rebuilt as a chat. You pick a topic on the left, tap a question, and watch it
"think" and answer, the way you would with an AI assistant.

**There is no AI behind it.** Every answer is a section of a markdown file that I wrote.

Live: <https://fnlsg.in>

---

## Why I built it this way

Most of us now spend our day talking to agents and LLMs. The chat box has become the default way
we ask software for things, so I wanted my own site to feel like that instead of like a brochure.

Three ideas sit behind it.

**1. The interface is a conversation.**
Chats on the left (Profile, Experience, Blog...), a message box at the bottom, follow-up
suggestions under every answer, "thinking" steps, streamed text, slash commands. It is the same
shape as the tools people already know, so nobody has to learn my site.

**2. English is the new programming language.**
I did not write most of this code by hand. I described what I wanted in plain English to a coding
agent (Claude Code or Codex). 
The site itself follows the same idea. The "program" is English too: the content is markdown files,
and making the site yours is also a matter of telling an agent what you want in English.

**3. Predictable beats clever, for a personal site.**
No LLM at runtime means it is free to host, instant, works offline once loaded, and can never make
up something about my career. The buttons are the guardrails. The conversation feels live, but it
is a decision tree I authored, and I can read every line of it.

---

## What you get

| Feature | What it does |
| --- | --- |
| Chats | A sidebar of topics. Each one keeps its own conversation. |
| Follow-up chips | Tappable suggestions under each answer. They drive the whole conversation. |
| Thinking + streaming | Each answer shows a collapsible "Thought for 0.6s" block, then types out. |
| Free text | The message box works. If the text matches a question it answers it, otherwise it says there is no LLM and offers suggestions. |
| Slash commands | Type `/` for `/help`, `/chats`, `/goto`, `/next`, `/prev`, `/random`, `/theme`, `/copy`, `/tokens`, `/panel`, `/sidebar`, `/clear`. |
| Side panel | Live view of the README being read (the active section lights up), plus Snapshot, Timeline and Links tabs. On wide screens drag its left edge to resize it (double-click resets); the width is remembered. |
| Collapsible sidebar | Collapses to an icon rail. |
| Token meter | A playful counter in the footer: a ring and a count that tick up as answers stream, plus `≈N tokens` under each answer. Estimates only (about 4 characters per token), and the cost is always ₹0.00. |
| Restart with undo | "Restart chat" clears a conversation and offers Undo. |
| Light and dark | Animated sun and moon toggle. |
| Mobile first | Swipe gestures, full-screen side panel, thumb-sized buttons. |

Keyboard: `↑`/`↓` in the box recall earlier messages, `Alt`+`↑`/`↓` switch chats, `Ctrl`+`B` toggles the
sidebar, `Ctrl`+`.` toggles the panel, `/` focuses the box.

It is plain HTML, CSS and one JavaScript file. No framework, no build step, no `npm install`.

---

## How I built it (and how you can get the same thing)

I started with an ordinary portfolio template from GitHub. It did its job, but it looked like every
other portfolio. Then I opened a coding agent in the repo and had a conversation. No design file, no
spec, just a series of small asks, each one looked at in the browser before the next. Roughly:

| Step | What I asked for, in plain English |
| ---: | --- |
| 1 | "Make my site look like an LLM chat. Chats on the left (profile, experience...), a message box that doesn't need an LLM, and follow-up buttons that lead to more follow-ups. Include the thinking, streaming, all of it." |
| 2 | "JSON isn't good enough for the content. Use README files instead." |
| 3 | "Make the primary colour blue. Add slash commands, and a way to move between conversations." |
| 4 | "In the footer say made with love from agents, no LLM here." |
| 5 | "Make the menu collapsible, and add a right-hand panel like Claude's artifacts tab, with the README and a few useful tabs." |
| 6 | "Use rounded cards like VS Code. A small round collapse button. Put my name, role and social links at the bottom." |
| 7 | "Most traffic will be mobile, get that right." |
| 8 | Polish: a better Restart button, a bigger avatar, a sun and moon theme animation, bigger social icons. |
| 9 | "Prod is broken" (I pasted the error and a screenshot). It turned out GitHub Pages was rewriting my markdown files; the agent found it and fixed it. |
| 10 | "Write a README and an agent README so anyone can clone this and make it their own." |

What I learned doing it that way:

- **Describe the experience, not the code.** "It should feel like talking to an LLM" got me further than any technical instruction.
- **Iterate in small steps and look at every result.** One ask, render it, react.
- **Show, don't tell.** I pasted screenshots of VS Code and of another app and said "like this". Agents are good at that.
- **Paste the real error.** When production broke, the screenshot and the error text were enough.
- **Put the rules in a file.** [AGENTS.md](AGENTS.md) is how the next agent (or the next person) learns the conventions without me explaining them.
- **Test where your users are.** I checked it at phone width, because that is where most visitors will be.

### Do it yourself, in English

Clone this repo, open it in a coding agent (Claude Code, Cursor, Copilot, whatever you use) and say:

> Follow AGENTS.md and make this site mine. Interview me first, and don't invent anything about me.

The agent will ask for your name, photo, links, work history and writing, rewrite the content, and
check its own work. [AGENTS.md](AGENTS.md) tells it how.

Want to build one from scratch for a different kind of site (a product page, a restaurant, a
newsletter)? The same recipe works. A starting prompt:

> I want my site to look and feel like a chat with an AI assistant, but with no LLM behind it.
> Chats on the left, one per topic. A message box at the bottom. Under every answer, 2 to 4 follow-up
> buttons that lead to other answers. Show "thinking" steps and stream the text. Keep all content in
> markdown files I can edit, not in the code. Plain HTML, CSS and JavaScript, no build step, hosted on
> GitHub Pages. Make it work well on a phone first. Start simple and I'll tell you what to change.

---

## Get it running

```bash
git clone https://github.com/<you>/<you>.github.io.git
cd <you>.github.io
python -m http.server 8000      # or: npx serve
```

Open <http://localhost:8000>.

> Opening `index.html` by double-clicking will not work. The page loads the markdown files with
> `fetch`, which browsers block on `file://`. Any static server is fine.

## Make it yours by hand

If you would rather do it yourself, work through this list:

1. **Your name.** `SITE` at the top of `assets/js/chat.js` (name and photo path), and the name, role, `<title>`, description and link-preview tags (`og:title`, `og:description`, `og:image` with your full site URL) in `index.html`.
2. **Your photo.** Overwrite `assets/images/ag_avatar.png` with your own square image. It is shown at 60px, so 256px is plenty and keeps the file small. If you use a different filename, update every reference: `grep -rn ag_avatar .` (it appears in `SITE` in `chat.js`, twice in `index.html`, and in `content/panel/snapshot.md`).
3. **Your links.** The four icons in the profile card in `index.html` (GitHub, LinkedIn, X, email).
4. **Your footer.** The "Every answer is a README in /content" link in `index.html` points at this repo. Change it to yours.
5. **Your chats.** Edit or replace the folders in `content/`. See [Writing content](#writing-content).
6. **Your side panel.** Edit `content/panel/snapshot.md`, `timeline.md` and `links.md`.
7. **Your domain.** Delete the `CNAME` file, or put your own domain in it.
8. **Your colour.** Change `--accent` in `assets/css/chat.css` (see [Theming](#theming)).
9. **Check it.** Run `node scripts/check-content.mjs` to catch broken links and duplicate ids, then look at the site at phone width.

---

## Writing content

Each chat is one file: `content/<chat>/README.md`. The folder name is the chat's id. It is just English with
a few conventions.

```markdown
---
title: Experience
icon: fa-solid fa-laptop
---

# Experience

This text before the first "##" is the assistant's opening message.

### Follow-ups

- [What do you do today?](#now)
- [Tell me about your studies](education)

## What do you do today? {#now}

<!-- thinking: Reading experience/README.md | Finding the current role -->

The answer. Normal **markdown** works.

### Follow-ups

- [How did it start?](#begin)
- [Show me the blog](blog#recent)

## How did it start? {#begin}

Another answer...
```

The rules:

- **Front matter:** `title` is the sidebar name. `icon` is any [Font Awesome 6 free](https://fontawesome.com/search?o=r&m=free) class string.
- **Opening message:** everything before the first `## `. Its follow-ups are the first chips a visitor sees.
- **Questions:** `## Question text {#id}`. The `{#id}` is required (letters, digits, `_`, `-`), unique inside the file, and must not be `start`. The body is the answer. The label of the chip that was tapped appears as the visitor's message; the heading is also used to match what visitors type in the message box.
- **Follow-ups:** a `### Follow-ups` list at the end of any section. `[Label](#id)` stays in this chat, `[Label](chat)` opens another chat, `[Label](chat#id)` jumps to a specific question in another chat.
- **Thinking steps (optional):** `<!-- thinking: step one | step two -->`. If omitted, a default is used.

Add a chat by creating `content/<name>/README.md` and adding one line to `content/README.md`:

```markdown
- [Projects](projects/README.md)
```

### Supported markdown

Headings, paragraphs, **bold**, *italic*, `inline code`, fenced code blocks, blockquotes, bullet and
numbered lists, horizontal rules, links (`http(s)`, `mailto:`, and `chat:<id>` to open a chat) and images
(`https://...` or `assets/...`). Not supported: tables, nested lists, raw HTML.

Three small extras for showing work:

- Several image lines in a row (no blank line between) become a wrapped grid of thumbnails, handy for app screenshots.
- Tapping any image opens a full-screen viewer: pinch, scroll wheel, double-tap or `+`/`-` to zoom, drag to pan, swipe or arrow keys to move through the set, `Esc` to close.
- An image whose alt text contains `icon` is shown as a small rounded app icon.
- A paragraph that is just a link to `https://play.google.com/...` is drawn as a "Get it on Google Play" button.

Keep images small. Screenshots at about 720px wide as WebP are 20 to 50 KB each, sharp enough to zoom and light on phones.

### Side panel tabs

`content/panel/README.md` lists the extra tabs, one markdown file each:

```markdown
- [Snapshot](snapshot.md)
- [Timeline](timeline.md)
```

Each file takes `title` and `icon` front matter. A **README** tab (live source of the open chat) is always
present. In panel files, `[Say hi](chat:contact)` opens a chat, and an image whose alt text starts with
`avatar` is shown as a round profile picture.

## Slash commands

| Command | Does |
| --- | --- |
| `/help` | Commands and shortcuts |
| `/clear` / `/clear all` | Restart this chat / every chat (with Undo) |
| `/chats` | List chats as chips |
| `/goto <chat>` | Jump to a chat (`/goto blog`) |
| `/next`, `/prev` | Move between chats |
| `/random` | Ask a random question |
| `/theme [light\|dark]` | Switch theme |
| `/copy` | Copy the conversation |
| `/tokens` | Estimated token usage for this chat and all chats (always free) |
| `/panel [tab]` | Toggle the side panel or open a tab (`/panel links`) |
| `/sidebar` | Collapse or expand the sidebar |

To add one, append to the `COMMANDS` array in `assets/js/chat.js` and add a `case` in `command()`.

## Theming

Colours are CSS variables at the top of `assets/css/chat.css`, with a light set in `:root` and a dark set in
`:root[data-theme="dark"]`.

```css
--accent: #2563eb;   /* light mode primary colour */
--accent: #5b9dff;   /* dark mode primary colour  */
--r: 18px;           /* corner radius of the floating cards */
```

Fonts are Inter and JetBrains Mono from Google Fonts; icons are Font Awesome from a CDN (both set in `index.html`).

Or just ask your agent: "make the primary colour green".

## Deploy to GitHub Pages

1. Name the repository `<your-username>.github.io` (this makes it your user site).
2. Push to `main`.
3. In the repo go to **Settings → Pages**, choose **Deploy from a branch**, branch `main`, folder `/ (root)`.
4. Visit `https://<your-username>.github.io`.

Keep the empty **`.nojekyll`** file in the repo root. Without it GitHub Pages runs Jekyll, which converts every
markdown file that has front matter into `.html`, so the site cannot find its own content (the chat then shows
GitHub's "404 File not found" page as text). This one only shows up after deploying, so it is worth knowing about.

For a custom domain, put it in a `CNAME` file at the repo root and add the DNS records GitHub lists.
If you do not have one, delete `CNAME`.

A project site (a repo not named `<username>.github.io`) also works, because every path in the site is relative.

## Project layout

```text
index.html               page shell: sidebar, chat area, side panel, footer
assets/
  css/chat.css           all styling (themes, cards, mobile, animations)
  js/chat.js             markdown renderer, README parser, chat engine, commands, panel
  images/ag_avatar.png   profile photo
content/
  README.md              list of chats (builds the sidebar)
  <chat>/README.md       one file per chat
  panel/                 extra side-panel tabs
scripts/check-content.mjs  validates the content (needs Node, optional)
AGENTS.md                instructions for AI coding agents
CNAME                    custom domain (delete if unused)
.nojekyll                keep this: stops GitHub Pages from rewriting the markdown files
```

## Troubleshooting

- **Blank page or "Couldn't load the README files"**: either you opened the file directly (use a local server), or on GitHub Pages the `.nojekyll` file is missing.
- **Chats show lowercase names, or a "404 File not found" page appears as text**: GitHub Pages is running Jekyll. Add an empty `.nojekyll` file to the repo root and push.
- **A chat does not show up**: it must be listed in `content/README.md` as `[Title](folder/README.md)`, and the folder name may only use letters, digits, `_` and `-`.
- **A question never appears**: its heading is missing `{#id}`, or the id is not unique. Run `node scripts/check-content.mjs`.
- **Old content after an edit**: the browser cached the markdown. Hard refresh (`Ctrl`+`Shift`+`R`).
- **A follow-up chip does nothing useful**: its target does not exist. The checker reports these.

## Credits

- The photo of the Upper Lake in Bhopal (`assets/images/bhopal-lake.webp`) is [Upper lake Bhopal](https://commons.wikimedia.org/wiki/File:Upper_lake_Bhopal.jpg) by Panwar abhi, licensed [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), via Wikimedia Commons. It was cropped and resized for this site.
