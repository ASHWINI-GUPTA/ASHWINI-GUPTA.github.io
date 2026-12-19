# Chat-style personal site

A personal website that looks and feels like talking to an AI assistant, with **no AI behind it**.
Visitors pick a chat on the left (Profile, Experience, Blog, ...), tap suggested questions, and watch
"thinking" steps and streamed answers appear. Every answer is a section of a plain markdown file
that you write.

Live example: <https://fnlsg.in>

- No build step, no framework, no npm install. Static HTML + CSS + one JavaScript file.
- All content lives in `content/` as markdown, so editing the site means editing text.
- Works on phones first: swipe gestures, full-screen side panel, thumb-sized chips.
- Light and dark themes with an animated sun/moon toggle.
- Hostable for free on GitHub Pages.

## What visitors get

| Feature | What it does |
| --- | --- |
| Chats | A sidebar of topics. Each one keeps its own conversation. |
| Follow-up chips | Tappable suggestions under each answer. They drive the whole conversation. |
| Thinking + streaming | Each answer shows a collapsible "Thought for 0.6s" block, then types out. |
| Free text | The message box works. If the text matches a question it answers it, otherwise it politely says there is no LLM and offers suggestions. |
| Slash commands | Type `/` for `/help`, `/chats`, `/goto`, `/next`, `/prev`, `/random`, `/theme`, `/copy`, `/panel`, `/sidebar`, `/clear`. |
| Side panel | A right-hand panel with a live view of the README being read (the active section is highlighted), plus Snapshot, Timeline and Links tabs. |
| Collapsible sidebar | Collapses to an icon rail. |
| Restart with undo | "Restart chat" clears a conversation and offers Undo. |

Keyboard: `↑`/`↓` in the box recall earlier messages, `Alt`+`↑`/`↓` switch chats, `Ctrl`+`B` toggles the
sidebar, `Ctrl`+`.` toggles the panel, `/` focuses the box.

## Quick start

```bash
git clone https://github.com/<you>/<you>.github.io.git
cd <you>.github.io
python -m http.server 8000      # or: npx serve
```

Open <http://localhost:8000>.

> Opening `index.html` by double-clicking will not work. The page loads the markdown files with
> `fetch`, which browsers block on `file://`. Any static server is fine.

## Make it yours

The fastest route is to hand this repo to a coding agent and say
*"Follow AGENTS.md and make this site mine. Ask me for anything you need."*
See [AGENTS.md](AGENTS.md). To do it by hand, work through this list:

1. **Your name.** `SITE` at the top of `assets/js/chat.js` (name and photo path), and the name, role and `<title>`/description in `index.html`.
2. **Your photo.** Overwrite `assets/images/ag_avatar.png` with your own square image (400px or more is plenty). If you use a different filename, update every reference: `grep -rn ag_avatar .` (it appears in `SITE` in `chat.js`, twice in `index.html`, and in `content/panel/snapshot.md`).
3. **Your links.** The four icons in the profile card in `index.html` (GitHub, LinkedIn, X, email).
4. **Your footer.** The "Every answer is a README in /content" link in `index.html` points at this repo. Change it to yours.
5. **Your chats.** Edit or replace the folders in `content/`. See [Writing content](#writing-content).
6. **Your side panel.** Edit `content/panel/snapshot.md`, `timeline.md` and `links.md`.
7. **Your domain.** Delete the `CNAME` file, or put your own domain in it.
8. **Your colour.** Change `--accent` in `assets/css/chat.css` (see [Theming](#theming)).
9. **Check it.** Run `node scripts/check-content.mjs` to catch broken links and duplicate ids, then look at the site on a phone-sized window.

## Writing content

Each chat is one file: `content/<chat>/README.md`. The folder name is the chat's id.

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

## Deploy to GitHub Pages

1. Name the repository `<your-username>.github.io` (this makes it your user site).
2. Push to `main`.
3. In the repo go to **Settings → Pages**, choose **Deploy from a branch**, branch `main`, folder `/ (root)`.

Keep the empty **`.nojekyll`** file in the repo root. Without it GitHub Pages runs Jekyll, which converts every markdown file that has front matter into `.html`, so the site cannot find its own content (the chat then shows GitHub's "404 File not found" page as text).
4. Visit `https://<your-username>.github.io`.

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

`assets/css/style.css`, `assets/js/script.js` and the `icon-*.svg` / `logo.svg` files are left over from the
original template and are no longer used. You can delete them.

## Troubleshooting

- **Blank page or "Couldn't load the README files"**: either you opened the file directly (use a local server), or on GitHub Pages the `.nojekyll` file is missing.
- **Chats show lowercase names, or a "404 File not found" page appears as text**: GitHub Pages is running Jekyll. Add an empty `.nojekyll` file to the repo root and push.
- **A chat does not show up**: it must be listed in `content/README.md` as `[Title](folder/README.md)`, and the folder name may only use letters, digits, `_` and `-`.
- **A question never appears**: its heading is missing `{#id}`, or the id is not unique. Run `node scripts/check-content.mjs`.
- **Old content after an edit**: the browser cached the markdown. Hard refresh (`Ctrl`+`Shift`+`R`).
- **A follow-up chip does nothing useful**: its target does not exist. The checker reports these.

## License

Add the license you want to use here. If you started from someone else's template, keep their license
and attribution too.
