# AGENTS.md

Instructions for AI coding agents working in this repository. Humans: see [README.md](README.md).

## What this is

A static personal website styled as a chat with an AI assistant. There is **no LLM and no backend**.
Every answer is a section of a markdown file in `content/`, rendered by one JavaScript file.

Constraints you must respect:

- **No build tooling.** No bundler, framework, TypeScript or npm dependencies. Plain HTML, CSS and one JS file.
- **Static hosting.** It is served from GitHub Pages. All paths must stay relative (`./assets/...`, `content/...`).
- **Content is markdown.** Do not hard-code copy into `index.html` or `chat.js` (a few small exceptions are listed below).
- **Mobile first.** Most visitors are on phones. Anything you change must work at 375px and 320px wide.

## Task: "make this site mine"

When the user asks you to personalise or adapt this site, do the following in order.

### 1. Ask before you write

Never invent biographical facts, employers, dates, numbers, clients or links. The current content describes a
different person; every fact in it must be replaced or removed. Ask the user for (or read from files they point you to):

- Full name, first name, headline/role, location
- Photo (a square image file) or permission to leave a placeholder
- Links: GitHub, LinkedIn, X/Twitter, email, anything else
- Work history (role, company, dates, 2 to 4 bullets each), education
- Projects, writing (title, URL, date, one-line summary)
- Which chats they want (default set: Profile, Experience, What I do, Blog, Education, Contact)
- Preferred accent colour (default blue)
- Custom domain, or none

If something is missing, leave that section out rather than filling it with plausible text. Say what you left out.

### 2. Replace the identity

| What | Where |
| --- | --- |
| Name used in the tab title and `/copy`, and the assistant avatar path | `SITE` constant at the top of `assets/js/chat.js` |
| `<title>`, meta description and the link-preview tags (`og:title`, `og:description`, `og:image`, which needs the full `https://` URL of the photo on the new domain) | `<head>` of `index.html` |
| Name, role, avatar, social links | `.sb-profile` block in `index.html` (4 links: GitHub, LinkedIn, X, email) |
| Footer link to the content folder | `.fineprint` block in `index.html` (the `href` points to the owner's repo) |
| Favicon | `<link rel="icon">` in `index.html` |
| Photo | `assets/images/ag_avatar.png` is referenced from `SITE.avatar` in `chat.js`, twice in `index.html` (favicon, profile card) and in `content/panel/snapshot.md`. Either overwrite that file (a 256px square is plenty, keep it small) or rename it and update every reference (`grep -rn ag_avatar .`) |
| Custom domain | `CNAME`. Delete the file if the user has no custom domain |
| Accent colour | `--accent`, `--accent-soft`, `--accent-ink` in both `:root` and `:root[data-theme="dark"]` in `assets/css/chat.css` |

### 3. Rewrite the content

- Edit or delete each folder in `content/` and keep `content/README.md` (the chat index) in sync.
- Rewrite `content/panel/snapshot.md`, `timeline.md`, `links.md`, and update `content/panel/README.md`.
- Keep the voice consistent and short. Answers should be a few lines; use lists for detail.
- Every answer should end with a `### Follow-ups` list so visitors are never at a dead end (2 to 4 items; mix same-chat and cross-chat).
- The opening message of each chat needs follow-ups too.

### 4. Verify (required)

1. `node scripts/check-content.mjs` must report `0 error(s)`. Read the warnings.
2. Search for leftovers of the previous owner: `grep -rniE "<old name>|<old company>|<old domain>|<old handle>" . --exclude-dir=.git`. There should be no matches (git history is fine).
3. Serve and look at it: `python -m http.server 8000`, then check:
   - every chat opens, its opening message streams, and every chip works (including cross-chat chips)
   - the README tab of the side panel highlights the right section when a chip is tapped
   - light and dark themes, and the collapsed sidebar
   - a 375px-wide viewport: no horizontal scroll, the drawer opens, the side panel opens full screen
   - the browser console shows no errors
4. Report what you changed and what you left out.

Do not commit or push unless the user asks. When you do commit, group related changes (for example content, then UI).

## Content format (strict)

Parsed by `parseReadme()` and `parseSection()` in `assets/js/chat.js`. Deviations silently drop content.

````markdown
---
title: Sidebar name
icon: fa-solid fa-laptop          # Font Awesome 6 free class string
---

# Page title (only a fallback if title: is missing)

Opening message (everything before the first "## ").

### Follow-ups

- [Label](#some-id)       # question in this chat
- [Label](other-chat)     # open another chat
- [Label](other-chat#id)  # specific question in another chat

## Question text shown as the visitor's message {#some-id}

<!-- thinking: step one | step two -->

Answer body in markdown.

### Follow-ups

- [Next question](#another-id)
````

Rules and gotchas:

- Chat id = folder name (`content/<id>/README.md`). Allowed characters: letters, digits, `_`, `-`. It must be listed in `content/README.md` as `- [Title](<id>/README.md)`.
- Each question heading needs `{#id}` (letters, digits, `_`, `-`). A `##` heading without it is **ignored**.
- Ids are unique per file. `start` is reserved for the opening message, so never use `{#start}`.
- `###` headings inside answers are fine, but a heading called exactly `### Follow-ups` starts the chip list. Put it last in the section: only its list items are used.
- Only list items of the form `- [Label](target)` are read as chips. Keep labels short (under about 40 characters); they are shown as buttons.
- The `<!-- thinking: ... -->` comment separates steps with `|`. Do not put `-->` inside any HTML comment, and do not nest comments (the first `-->` ends the comment).
- Supported markdown: headings, paragraphs, bold, italic, inline code, fenced code, blockquotes, bullet and numbered lists (no nesting), `---`, links (`http(s)`, `mailto:`, `chat:<id>`), images (`https://` or `assets/` only). Extras: consecutive image-only lines render as a thumbnail grid, and tapping any image opens the full-screen viewer (zoom, pan, swipe; `lb` in `chat.js`); an image with `icon` in its alt text is a small app icon; a paragraph containing a `https://play.google.com/...` link is styled as a button. Resize images before adding them (about 720px wide, WebP). **Not** supported: tables, nested lists, raw HTML, footnotes.
- Panel tabs: files listed in `content/panel/README.md` as `- [Title](file.md)`, with optional `title` and `icon` front matter. In them `[text](chat:<id>)` opens a chat. `![avatar](assets/images/<file>)` renders a round profile photo.
- The tapped chip's **label** is shown as the visitor's message; the question heading is not. Write labels as the visitor would say them ("What do you do today?").
- Free-text input is matched by keyword against question headings and answer bodies (`bestMatch()`, threshold 3), so descriptive headings make the message box smarter.

## Code map: `assets/js/chat.js`

Top to bottom (search for the banner comments):

| Section | Responsibility |
| --- | --- |
| `SITE` | Name used in the tab title and `/copy` |
| markdown | `inline()` and `md()`: the small renderer (extend here to support new syntax) |
| README parsing | `parseSection()`, `parseReadme()`, `loadContent()` (also loads the panel tabs) |
| character | `buddy`: the animated avatar (`assets/character-animations/web/*.mp4`) in every `.buddy-slot`: `working-thinking` while answering (`buddy.working(true)`), `idle` otherwise. `claim()` keeps only the newest answer's avatar animated. Off under reduced motion and data saver |
| animation | `sleep()`/`skipNow()`, `playBot()` (thinking steps then streamed text), `renderStatic()`, `renderAll()` |
| actions | `answer()`, `follow()`, `startIntro()`: conversation flow. The chat log lives in `chatLog[chatId]` (never name a top-level variable `history` or anything else on `window`) |
| free text | `bestMatch()`, `freeText()` |
| side panel | `renderPanel()`, `sectionRange()`, `panelFocus()`: README tab highlighting the active section |
| tokens | `chatTokens()`, `syncTokens()`: the footer meter, a playful estimate (about 4 characters per token, a made-up 8k window) |
| slash commands | `COMMANDS`, `command()`, the menu (`updateMenu()`, `chooseItem()`) |
| theme | `setTheme()`: circular reveal via View Transitions with a fade fallback |
| restart + undo | `restartChat()`, `toast()` |
| UI wiring | sidebar, composer, keyboard shortcuts, touch/swipe handling, `selectChat()` |
| boot | `loadContent()`, then `selectChat()` |

State persisted in `localStorage`: `theme`, `sb` (sidebar collapsed), `panel` (side panel open/closed), `panelw` (side panel width in px).

## CSS notes: `assets/css/chat.css`

- Design tokens are the variables at the top (`--accent`, `--canvas`, `--bg`, `--panel`, `--r`, ...). Prefer changing tokens over hard-coding colours.
- Layout is three floating rounded cards (`.sidebar`, `.main`, `.panel`) on `--canvas`.
- Breakpoints: `<= 1100px` the side panel becomes an overlay; `<= 820px` is the phone layout (drawer sidebar, full-screen panel sheet, 16px input to prevent iOS zoom). Keep both working.
- The collapsed sidebar is driven by `:root[data-sb="collapsed"]`, the theme by `:root[data-theme]`; both are set before paint by the inline script in `index.html`.
- Respect `prefers-reduced-motion`; there is a global rule at the end of the file.

## Do and don't

- Do keep the site working with JavaScript files served as-is (no transpilation). Use modern but widely supported syntax.
- Do keep tap targets at least about 40px on phones.
- Do keep external requests to the existing ones (Google Fonts, Font Awesome CDN). Do not add analytics, trackers or third-party scripts unless the user asks.
- Do escape user-visible text the way `md()`/`esc()` already do. Never insert content with `innerHTML` unescaped.
- Don't introduce a framework, bundler, package.json or build step.
- Don't rename `content/` or the `README.md` filenames inside it; the loader expects them.
- Don't delete `.nojekyll`. GitHub Pages runs Jekyll unless it is present, and Jekyll converts every `.md` file with front matter to `.html`, which makes `content/**/README.md` return 404 in production (the chats then show GitHub's 404 page as text, with lowercase names). `check-content.mjs` fails if it is missing.
- Local servers do not run Jekyll, so this bug only appears after deploying. After the first push, open `https://<site>/content/profile/README.md` and confirm it returns markdown, not a 404.
- Don't leave the previous owner's personal data (name, email, employer, handles, domain) anywhere.
- Don't publish or push without being asked.
