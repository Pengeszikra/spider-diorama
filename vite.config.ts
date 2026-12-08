import { defineConfig } from 'vite';
import { devvit } from '@devvit/start/vite';
import { readFileSync, writeFileSync } from 'node:fs';

// the app's version for the start screen (host.js shows it on the planet choice; the feed card imports package.json itself)
const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));
const [yy, mm, packed] = version.split('.').map(Number);
const pad = (n: number, w: number) => String(n).padStart(w, '0');
const shown = `${pad(yy, 2)}.${pad(mm, 2)}.${pad(Math.floor(packed / 1000), 2)}.${pad(packed % 1000, 3)}`;
writeFileSync(new URL('./src/client/public/version.json', import.meta.url), `${JSON.stringify({ version, shown })}\n`);

export default defineConfig({
  plugins: [
    devvit({
      // Spider-Paint's page keeps its CSS as written (no minifier rewriting a 1000-line sheet); its scripts are files in
      // public/ that Vite copies, not bundles (the "can't be bundled without type=module" notes are expected)
      client: { build: { cssMinify: false } },
    }),
  ],
});
