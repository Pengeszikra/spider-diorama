// The Devvit client calls Spider-Paint's side (host.js, a plain script) may need, bundled by Vite: globalThis.SPIDER_DEVVIT.
// exitExpandedMode wants the user's gesture, so the last key or tap is kept for it.
import * as devvit from '@devvit/web/client';

let gesture = null;
for (const type of ['keydown', 'pointerdown']) addEventListener(type, (e) => e.isTrusted && (gesture = e), { capture: true, passive: true });

globalThis.SPIDER_DEVVIT = {
  // out of the program: back to the feed, or (when that cannot be done) to the given post
  leave: async (url) => {
    try {
      if (devvit.exitExpandedMode && gesture) return await devvit.exitExpandedMode(gesture);
    } catch (e) {
      console.warn('exitExpandedMode:', e);
    }
    if (url && devvit.navigateTo) devvit.navigateTo(url);
  },
};
