# Hosted content: findings (not a compliance statement)

Notes for the content disclaimer work (DISCLAIMER.md). This is a list of what the programs keep and publish, written for a
professional review; it does not claim that anything here meets any law or policy.

## spider-diorama (Reddit / Devvit)

- `/daily` publishes user-made worlds (an empty scene is posted as the globe with random land materials) as **public Reddit posts** made by the app (`reddit.submitCustomPost`), in the subreddit the
  app is installed in. The post title is the user's text (up to 120 characters).
- The scene (a gzipped 3Draft scene file), the title, the author's username and the object count are kept in the app's Redis,
  keyed by post id (`post:`, `scene:`, `meta:`), and the post card's turntable GIF of the model (`gif:`, at most about 1 MB). Nothing else is stored; there are no accounts.
- When a post is deleted (by its author, a moderator or Reddit) the `onPostDelete` trigger deletes those keys
  (`src/server/routes/triggers.ts`). Not yet tried on Reddit itself.
- Moderation is Reddit's own: posts can be reported, removed and locked with the normal Reddit tools; the app adds no
  moderation of its own and no filter of scene contents (a scene is geometry, colours and a title).
- Before publishing, the `/daily` hint and the posting note show: "By publishing this world, you confirm that you are
  responsible for its content and that it complies with applicable laws and Reddit's policies." The full text: `/legal`.
- Reddit's Devvit Rules could not be read from here (developers.reddit.com was not reachable from the build machine). Third-party
  Devvit apps describe a rule that data about deleted posts / accounts must be removed; the post deletion part is done above,
  account deletion is not handled (no `onAccountDelete` trigger was found in the config schema those apps cite). **To check
  against the current Devvit Rules, Developer Terms and Reddit's Content Policy before the app is published**, together with
  whether the app README / description needs a privacy note or terms page.

## Spider-Paint, spi3der (web, MCP)

- Share links carry the whole scene in the URL fragment (`#scene=`, `#sky=`): nothing is uploaded or stored by the server.
- The MCP workshop (`mcp/workshop-session.js`) keeps a shared session's scene **in memory** on the server, at most 2 hours and
  64 sessions, up to 600 kB each; a restart drops it. It is not published anywhere and is reachable only by its random id.
- `/save`, the store and stories stay in the browser (localStorage / files the user downloads).

## spi3derr, spi3desker, 3Draft, 3Drraft

- Local programs and libraries: no hosting. Files are written only where the user asks.

## Tüskék és Gyökerek (tuskek-es-gyokerek)

- A static website: it hosts no user content.
