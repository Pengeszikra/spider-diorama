# spider-diorama

Spider-Paint diorama builder for the Reddit game competition (Devvit Web).

**First round:** Spider-Paint itself, one to one, inside a Reddit post, to see how well it runs there. It will be cut down
step by step into a diorama builder.

## How it works on Reddit

- **The app's post** (made when the app is installed, or by a moderator from the subreddit menu: *Spider Diorama: post the
  app*): its card opens **Spider Paint**, which starts with the planet choice (*Select your planet base form*: Globe, Flat Earth or
  Cube; Tab / the pointer, Enter / a click), then the whole program (the HUD, Q edit, VV, materials, everything).
- **`/daily [title]`** (Enter, then the command): the model on screen goes to the subreddit as a **new post** (then the program closes),
  titled *title · by u/you*. The scene travels gzipped (a 3Draft scene shrinks 5–10 x; up to about 4 MB packed).
- **A daily post**: its card shows the title and the author; *View in 3D* opens the model in a **viewer**: the same
  Spider-Paint with the HUD to look round (the sticks, Tab, T, Space, zen, Enter), but without its edit parts: no Q, no
  VV, no painting, no deleting, no material setter.

## Layout

| | |
|---|---|
| `src/client/game.html` | Spider-Paint's `index.html` (the expanded post), made by the sync |
| `src/client/public/` | what that page loads, at Spider-Paint's own paths: `main.mjs` (its module), `inline-N.js`, `engine/`, `src/`, `models/`, `help/` (all from the sync), plus our own `host.js` (the `/daily` command and the viewer) and `boot.js` (starts `main.mjs`) |
| `src/client/splash.*` | the feed card |
| `src/server/` | Hono on Devvit: `/api/init` (which post is this: the app, or a daily post and its scene), `/api/daily` (a new daily post), the menu item and the install trigger |
| `tools/sync-spider-paint.mjs` | brings Spider-Paint over |
| `dev/local.mjs` | a local stand-in for Reddit |

Spider-Paint's files are never edited here: `npm run sync -- <path to Spider-Paint>` (default `../Spider-Paint`) copies
them again. Spider-Paint knows nothing of Reddit; it only reads `globalThis.SPIDER_HOST` (commands for its find box, and
a `ready` promise that may ask for the viewer and hand it a scene), which `host.js` sets.

## Commands

```sh
npm install
npm run sync -- ../Spider-Paint   # after Spider-Paint changes
npm run local                     # http://localhost:5175/game.html, without Reddit (/daily prints the viewer's address)
npm run login                     # once
npm run init                      # once: vite build + devvit init (registers the app)
npm run dev                       # devvit playtest in your test subreddit
npm run deploy                    # vite build + devvit upload
npm run bump                      # the date version (YY.M.DNNN), each commit
```

The Devvit app is `spider-diorama` (devvit.json; registered with `npm run init`), its playtest subreddit r/spider_diorama_dev.
