<p align="center">
  <img src="public/icons/icon.svg" alt="Wenen logo" width="88">
</p>

<h1 align="center">纸上 Wenen</h1>

<p align="center">
  <em>“Where the waters end, sit and watch the clouds arise.”</em><br>
  A distraction-free writing app: one warm page, and one person writing. Nothing else — no toolbar.
</p>

<p align="center">
  <strong>Read this in other languages:</strong>
  <a href="README.md">English</a> |
  <a href="README.zh-CN.md">简体中文</a> |
  <a href="README.zh-TW.md">繁體中文</a> |
  <a href="README.ja.md">日本語</a> |
  <a href="README.ko.md">한국어</a>
</p>

<p align="center">
  <strong>Live demo:</strong> <a href="https://wenen.onnx.click">wenen.onnx.click</a>
</p>

<p align="center">
  <img src="docs/screenshot-en.png" alt="The writing page" width="720">
</p>

<p align="center">
  <img src="docs/screenshot-dark.png" alt="Night paper" width="720"><br>
  <em>Night paper — warm dark brown, easy on the eyes after dark.</em>
</p>

<p align="center">
  <img src="docs/screenshot-settings.png" alt="Appearance settings" width="720"><br>
  <em>Settings stay hidden behind the quiet corner button until you need them.</em>
</p>

<p align="center">
  <img src="docs/screenshot-tools.png" alt="Text tools" width="720"><br>
  <em>Text tools: find, regex replace, and cleanups that only touch the characters.</em>
</p>

## Features

- **A single quiet page** — a title and plain-text paragraphs on warm paper. No toolbar, no rich text, no images; paste and drop keep plain text only.
- **Saves itself locally** — autosaved to this browser after every pause (also on blur, backgrounding and close), protected against cross-tab overwrites. You can also save up to five snapshots manually and restore or delete them.
- **Comfortable to write in** — global fonts (Noto Serif SC / LXGW WenKai, Newsreader for Latin), text size 16–26, light / night / system-following paper, focus dimming, typewriter scrolling, an optional word goal shown in the corner, and a fullscreen mode (in the Writing pane) that hides the browser UI.
- **An animated caret** — title and body share one custom caret (soft / crisp / steady) in the spirit of VS Code: quick to arrive, gentle to settle, blinking only after a pause, and following IME composition.
- **Text tools** — find with overlay highlights and a persistent find bar, regex replace with `$1`/`$2` groups, remove blank lines, strip leading spaces.
- **Files** — export as `.txt` or `.md`, import `.txt`/`.md` (or drop a file onto the page), and print onto a clean white sheet.
- **Five-language interface** — 简体中文 / English / 繁體中文 / 日本語 / 한국어, following your browser language by default.
- **Custom overlay scrollbar** — floats over the content without taking layout space, draggable, fading away when idle.
- **Works offline** — installable PWA shell with network-first caching; your caret and scroll position are restored on return.

## Requirements

- Node.js 18 or later (only for the tiny local static server)
- A modern browser (Chrome, Edge, Firefox, Safari)

No dependencies. No build step.

## Quick start

```bash
git clone git@github.com:alltobebetter/Wenen.git
cd Wenen
npm start
```

Then open <http://localhost:5173>. For development, `npm run dev` restarts the server automatically on changes.

## Usage

- Just start typing — saving is automatic, there is no save button to hunt for.
- The quiet bar at the bottom shows the character count (goal progress, or the selected-text count while text is selected), the save state, and **Settings**, which opens a two-column panel: Appearance / Writing / Tools / File / About.
- Typing a title and pressing Enter lands you at the start of the body.

### Shortcuts

| Keys | Action |
|---|---|
| `Ctrl/Cmd + S` | Save now |
| `Ctrl/Cmd + ]` | Insert a full-width indent (Tab itself moves focus) |
| `Shift + Enter` | Line break inside a paragraph |
| `Enter` (in title) | Jump to the start of the body |
| `↑` / `↓` or `Enter` / `Shift + Enter` | Previous / next find match |

## Configuration

| Variable | Default | Description |
|---|---|---|
| `PORT` | `5173` | Port for the local server |

Everything else — document, settings, snapshots, scroll position — lives in this browser's `localStorage`. Clearing site data removes it all.

## Project structure

```
server.js               zero-dependency static file server
public/
  index.html            the page and the settings panel
  app.js                editor, caret, tools, storage, scrollbar
  i18n.js               five-locale dictionaries and locale helpers
  style.css             paper theme, motion, print styles
  sw.js                 offline shell cache (network-first)
  manifest.webmanifest  PWA manifest
  icons/icon.svg        app icon (rounded triangle outline)
  sponsor/              WeChat / Alipay QR codes (About pane)
docs/screenshot*.png    screenshots (en / zh-CN / zh-TW / ja / ko, plus dark / settings / tools)
docs/promo/             promo screenshots and post draft
```

## Privacy

Your words never leave this device: no account, no sync, no analytics. The only network requests are the page itself and, on first use, the Chinese font slices from Google Fonts (loaded by unicode-range as needed; the Latin font is self-hosted).

## Contributing

Issues and pull requests are welcome. Please keep the project dependency-free and consistent with its quiet philosophy: if a feature needs a toolbar, it probably belongs elsewhere.

<p align="center"><strong>LINUX DO:</strong> <a href="https://linux.do/">linux.do</a></p>
