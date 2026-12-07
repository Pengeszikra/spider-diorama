// Starts Spider-Paint's module (main.mjs, its code as it is): a classic script, so Vite copies the module untouched instead of
// bundling it. A failure shows on the page (a phone has no console).
import('./main.mjs').catch((e) => {
  const p = document.createElement('pre');
  p.style.cssText = 'position:fixed;inset:auto 8px 8px 8px;z-index:99;background:#300;color:#fdd;padding:8px;white-space:pre-wrap;font:12px monospace';
  p.textContent = `Spider Diorama could not start: ${e?.stack ?? e}`;
  document.body.append(p);
});
