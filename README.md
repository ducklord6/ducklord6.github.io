# ducklord6.github.io

Small games and browser tools, served as plain static files by GitHub Pages at
<https://ducklord6.github.io/>.

## Layout

```
index.html              homepage: a keypad of links to the projects
404.html                themed not-found page with a forwarding table
assets/site.css         homepage + 404 styles (dark theme, plaque, keys)
assets/site-nav.css     shared "-- all projects" back link used by the tools and games
games/                  playable pages
  dot-swarm.html
  color-dynamics.html
  gem-miner.html        Gem Clicker
tools/                  utility pages
  keyboard-shifter.html
  media-player.html
  qr-transfer.html
  chatbot.html          Duckbot, a local assistant with live lookups
downloads/              files offered for download (dotgame2.zip)
archive/                older pages, not linked from the homepage
```

## Homepage

`index.html` is one plaque of equal-sized keys, two per row, flush to the edges.
It derives everything from the list of keys:

- **Adding a site**: copy one `<a class="key" href="…"><span>Name</span></a>` block
  inside `<nav class="content">` and change the href and label. That's the whole
  change — the grid reflows, and an odd last key spans the full row
  (`.content > .key:last-child:nth-child(odd)`), so no page ever leaves a hole.
- **Hiding a key** without deleting it: comment the block out. That's how the
  `.zip` download key is currently parked.
- The plaque scales in from the centre once per load; `prefers-reduced-motion`
  skips the animation.
- `assets/site.css` is linked with a `?v=` query string. Bump it whenever the
  stylesheet changes, otherwise Pages' cached copy (600s) can pair with new markup.

## Tool pages

Each game and tool is a single self-contained HTML file with its own CSS and JS —
no build step, no bundler, no framework. Some load a library at runtime:

| Page | External scripts |
| --- | --- |
| `tools/qr-transfer.html` | `qrcodejs` and `jsQR` from CDNs |
| `games/color-dynamics.html` | Tailwind Play CDN |

Pages that need no network (the gem clicker, the keyboard shifter, the media
player) run fully offline once loaded.

## Chatbot

`tools/chatbot.html` — Duckbot, a rule-based assistant with live lookups. No
account, no model, no API key, nothing proxied.

Local, works offline:

- the site list and navigation, with follow-ups ("open it", "tell me more")
- math (functions, factorial), unit and temperature conversion, percentages
- date arithmetic, word/character counts, case and reversal
- base64, hex/rgb colours, passwords, UUIDs, primes, gcd/lcm, Fibonacci, Roman numerals
- memory: "my name is …", "remember my editor is Vim", "what is my editor"
- dice, coins, jokes, the time and date

Live lookups, only when asked:

| What | Source |
| --- | --- |
| any question, "look up …" | Wikipedia search + summary |
| "weather in …", "time in …" | Open-Meteo geocoding and forecast |
| "define …" | Wiktionary |
| "100 usd to eur" | Frankfurter (ECB reference rates) |
| "price of bitcoin" | Coinbase spot price |
| "npm react" | npm registry |
| "github owner/repo" | GitHub REST API |
| "books about …" | Open Library |
| "hacker news", "news about …" | Hacker News (Firebase, Algolia) |
| nothing found | a DuckDuckGo search link |

The **Online** switch in the header turns every network call off and is
remembered per browser. Lookups go straight from the browser to those services;
nothing is sent unless you ask for one. Chat history, memory and the switch live
in `localStorage` (`chatbot.v1`, `chatbot.memory.v1`, `chatbot.online`).

## Gem Clicker

`games/gem-miner.html` — click or tap the diamond to mine.

- Upgrades in two lines: click power and idle mining, each buyable ×1, ×10 or MAX.
- **Combo**: clicking within 1.4s keeps a multiplier that grows +10% per click.
- **Space** mines continuously while held (20/sec); multi-touch taps each count.
- Golden gems surface every 12–24s and pay a burst of gems.
- Offline income accrues up to 8 hours while the tab is closed.
- Refine at 500K lifetime gems for permanent cores (+15% each).
- Progress autosaves to `localStorage` under `gemClicker.v1`; Reset wipes it.

Input is handled so a burst of clicks or taps costs one frame of DOM work:
events only update numbers, and a frame loop writes the counters, shop and
effects once per frame.

## Local preview

No dependencies to install. Serve the folder with anything that returns files:

```sh
python3 -m http.server 3000
# or: npx serve .
```

Then open <http://localhost:3000/>.

## Deploying

The repository is the site: pushing to `main` on
`github.com/ducklord6/ducklord6.github.io` publishes it through GitHub Pages.
Paths are relative, so pages also run from a subfolder.
