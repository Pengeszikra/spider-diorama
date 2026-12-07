import { defineConfig } from 'vite';
import { devvit } from '@devvit/start/vite';

export default defineConfig({
  plugins: [
    devvit({
      // Spider-Paint's page keeps its CSS as written (no minifier rewriting a 1000-line sheet); its scripts are files in
      // public/ that Vite copies, not bundles (the "can't be bundled without type=module" notes are expected)
      client: { build: { cssMinify: false } },
    }),
  ],
});
