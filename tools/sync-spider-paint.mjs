// Brings Spider-Paint over, one to one: `node tools/sync-spider-paint.mjs [path to a Spider-Paint checkout]` (default
// ../Spider-Paint). Run it again whenever Spider-Paint changes; nothing in its files is edited by hand here.
//
// What it makes (Devvit's Vite plugin builds from src/client, and copies src/client/public as it is):
//   src/client/game.html        Spider-Paint's index.html, the expanded post. Its scripts become files (a Reddit webview may
//                               not run inline scripts): the classic ones inline-N.js, the big module main.mjs (started by
//                               boot.js, a classic script, so Vite leaves it alone), and host.js (spider-diorama's own: the
//                               /daily command, the viewer of a daily post) goes in first, with bridge.js (the Devvit
//                               client calls it needs, bundled by Vite). The PWA links (icon, manifest) go.
//   src/client/public/          main.mjs, inline-N.js and what they load at run time, at the same paths as in Spider-Paint
//                               (the page fetches them relative to itself): engine/, src/, models/, help/.
//   src/client/public/DISCLAIMER.md, DISCLAIMER.hu.md   the content disclaimer (/legal shows it).
//   src/client/public/SPIDER-PAINT.txt   which Spider-Paint version it is.
import { readFileSync, writeFileSync, rmSync, cpSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const from = resolve(process.argv[2] ?? join(root, '..', 'Spider-Paint'));
if (!existsSync(join(from, 'index.html'))) {
  console.error(`no Spider-Paint at ${from} (give its folder: node tools/sync-spider-paint.mjs <path>)`);
  process.exit(1);
}
const client = join(root, 'src', 'client');
const pub = join(client, 'public');
const DIRS = ['engine', 'src', 'models', 'help'];

// the run-time files
for (const d of DIRS) rmSync(join(pub, d), { recursive: true, force: true });
mkdirSync(pub, { recursive: true });
for (const f of readdirSync(pub)) if (f === 'main.mjs' || /^inline-\d+\.js$/.test(f)) rmSync(join(pub, f));
for (const d of DIRS) cpSync(join(from, d), join(pub, d), { recursive: true });
// the post's own models: the globe, and the plain LARK-4C lander (assets/models/, from 3draft-models); the deep sky and the
// LARK-4C stories stay out (a diorama is built on a planet, and the stories are 8 MB): the list takes them from 3draft-models
const LEFT_OUT = /^(deepsky|lark-4.*-story)\.3draft$/;
const OWN = {"value": "lark-4", "label": "LARK\u20134C \u2014 crew and cargo lander", "file": "lark-4.3draft", "kind": "scene"};
for (const f of readdirSync(join(pub, 'models'))) if (LEFT_OUT.test(f)) rmSync(join(pub, 'models', f));
cpSync(join(root, 'assets', 'models', OWN.file), join(pub, 'models', OWN.file));
{
  const at = join(pub, 'models', 'index.json');
  const idx = JSON.parse(readFileSync(at, 'utf8'));
  idx.scenes = [...(idx.scenes ?? []).filter((x) => !LEFT_OUT.test(x.file ?? '') && x.value !== OWN.value), OWN];
  if (Array.isArray(idx.offline)) idx.offline = idx.offline.filter((f) => !LEFT_OUT.test(f));
  idx.about = "This post's own models: the globe and the LARK-4C lander. Every other model comes from the shared library, https://github.com/Pengeszikra/3draft-models.";
  writeFileSync(at, `${JSON.stringify(idx, null, 2)}\n`);
}
// the content disclaimer (the help's /legal fetches it beside the page)
for (const f of ['DISCLAIMER.md', 'DISCLAIMER.hu.md']) cpSync(join(from, f), join(pub, f));

// the page
let html = readFileSync(join(from, 'index.html'), 'utf8');
html = html.replace(/^\s*<link rel="(icon|apple-touch-icon|manifest)"[^>]*>\n/gm, '');
let n = 0;
let first = true;
html = html.replace(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/g, (all, attrs = '', body) => {
  const host = first ? '<script src="host.js"></script>\n  <script type="module" src="./bridge.js"></script>\n  ' : '';
  first = false;
  if (/\ssrc=/.test(attrs)) return host + all; // (already a file)
  if (/type="module"/.test(attrs)) {
    writeFileSync(join(pub, 'main.mjs'), body.replace(/^\n/, ''));
    return `${host}<script src="boot.js"></script>`;
  }
  const name = `inline-${++n}.js`;
  writeFileSync(join(pub, name), body.replace(/^\n/, ''));
  return `${host}<script src="${name}"></script>`;
});
html = html.replace(/<title>[^<]*<\/title>/, '<title>Spider Diorama</title>');
writeFileSync(join(client, 'game.html'), html);

const pkg = JSON.parse(readFileSync(join(from, 'package.json'), 'utf8'));
writeFileSync(join(pub, 'SPIDER-PAINT.txt'), `Spider-Paint ${pkg.version}\nfrom ${from}\n`);
console.log(`Spider-Paint ${pkg.version} -> src/client (game.html, ${n} inline scripts, main.mjs, ${DIRS.join(', ')})`);
