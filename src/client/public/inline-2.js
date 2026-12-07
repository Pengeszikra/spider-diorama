    // If the module script above never ran (the engine did not load: no network, or an outdated cache), say so instead of staying blank.
    // The module loads the engine from the network first; a slow device (a headset's browser) can take a while, so only a module
    // that has not even started after 20 s counts as failed. Then the page reloads itself once (a CDN that was not ready yet, a
    // half-fetched file), and only if that does not help either it says so.
    setTimeout(() => {
      if (window.__booted || window.__ready) return;
      let tried = false;
      try { tried = sessionStorage.getItem('engine-retry') === '1'; } catch {}
      if (!tried) {
        try { sessionStorage.setItem('engine-retry', '1'); } catch {}
        return location.reload();
      }
      const note = document.createElement('div');
      note.style.cssText = 'position:fixed;left:12px;right:12px;top:45%;z-index:99;text-align:center;font:13px/1.5 monospace;color:#f1481c;background:#000c;padding:12px;border-radius:10px';
      note.textContent = 'The engine did not load (network, or an outdated cache). Reload; if it stays, clear the site data of this page.';
      document.body.append(note);
    }, 20000);
    window.addEventListener('load', () => setTimeout(() => { if (window.__booted) try { sessionStorage.removeItem('engine-retry'); } catch {} }, 1000));
  