// spider-diorama's side of Spider-Paint (it runs before Spider-Paint's module: Spider-Paint reads globalThis.SPIDER_HOST).
//
// - /daily [title]: the model on screen goes to the subreddit as a new post, then the program closes. The post opens a viewer: the same Spider-Paint,
//   with the HUD to look round but without its edit parts (no Q, no VV, no painting).
// - In a daily post, `ready` hands Spider-Paint that post's scene and asks for the viewer; in the app's post it starts with
//   the planet choice (Select your planet base form: Globe, Flat Earth or Cube).
//
// The post's card in the feed shows the turntable of what the camera showed at /daily, as an animated GIF (from where the eye
// was, round the middle of the objects in view; none in view: the whole scene from three quarters). An empty scene is posted
// as the globe, each land in a random material.
//
// The scene travels gzipped and base64-coded (a 3Draft scene shrinks 5-10 x), so a bigger model still fits in one request
// and in one Redis value.
(() => {
  document.documentElement.classList.add('hosted'); // (Spider-Paint keeps its classic bars hidden until it is up)
  // spider-diorama's version (version.json, written from package.json by the build) on the start screen, the planet choice
  addEventListener('DOMContentLoaded', () => {
    const el = document.createElement('div');
    el.id = 'dioramaVer';
    el.style.cssText = 'position:fixed;top:8px;right:12px;z-index:50;font:11px ui-monospace,monospace;letter-spacing:.04em;color:#f2ead3cc;text-shadow:0 1px 3px #000;pointer-events:none';
    document.body.append(el);
    const shown = () => (el.style.display = document.body.classList.contains('planet') ? '' : 'none');
    new MutationObserver(shown).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    shown();
    fetch('version.json').then((r) => r.json()).then((d) => (el.textContent = `Spider-Diorama ${d.shown ?? d.version}`)).catch(() => el.remove());
  });
  const pack = async (obj) => {
    const gz = new Blob([JSON.stringify(obj)]).stream().pipeThrough(new CompressionStream('gzip'));
    const bytes = new Uint8Array(await new Response(gz).arrayBuffer());
    let s = '';
    for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    return btoa(s);
  };
  const b64 = (bytes) => {
    let s = '';
    for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    return btoa(s);
  };
  // the card's GIF: smaller until it fits (a post carries at most GIF_MAX bytes of it); null when it cannot be made
  const GIF_MAX = 900_000;
  const cardGif = async (api, whole = false) => {
    for (const o of [{ size: 288, frames: 96 }, { size: 224, frames: 96 }, { size: 160, frames: 96 }]) {
      try {
        const bytes = await api.gif?.({ ...o, seconds: 6, whole }); // (a slow turn: 96 frames in 6 s)
        if (!bytes) return null;
        if (bytes.length <= GIF_MAX) return b64(bytes);
      } catch {
        return null; // (no GPU here: the post goes without its picture)
      }
    }
    return null;
  };
  const unpack = async (b64) => {
    const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    return JSON.parse(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text());
  };
  const call = async (path, body) => {
    const res = await fetch(path, body === undefined ? undefined : { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
    const data = await res.json().catch(() => ({ status: 'error', message: `${res.status} ${res.statusText}` }));
    if (!res.ok || data.status === 'error') throw new Error(data.message ?? `${res.status}`);
    return data;
  };

  const ready = call('/api/init')
    .then(async (d) => (d.mode === 'daily' ? { viewOnly: true, scene: d.scene ? await unpack(d.scene) : null, title: d.title, author: d.author } : { mode: d.mode, user: d.user, intro: 'planet' }))
    .catch(() => ({})); // (outside Reddit: plain Spider-Paint)

  // shown before a world goes public (the /daily hint and the posting note), no dialog; the full text: /legal
  const NOTICE = "By publishing this world, you confirm that you are responsible for its content and that it complies with applicable laws and Reddit's policies. Full disclaimer: /legal";

  globalThis.SPIDER_HOST = {
    ready,
    commands: [
      {
        names: ['daily'],
        hint: `post this model to the subreddit: a new post that shows it in a viewer (look round, no editing) · /daily <title> · ${NOTICE}`,
        free: true,
        run: async (arg, api) => {
          if (api.viewOnly()) return 'daily: this post only shows a model; open Spider-Diorama to build one';
          let whole = false;
          if (!api.objects()) {
            // nothing made: the post shows the globe, its lands in random materials (its card: the whole globe turning)
            if (!api.globe) return 'daily: the scene is empty, make something first';
            await api.globe();
            whole = true;
          }
          const title = String(arg ?? '').trim().slice(0, 120);
          api.note(`daily: drawing the card… ${NOTICE}`);
          const gif = await cardGif(api, whole);
          api.note(`daily: posting… ${NOTICE}`);
          const r = await call('/api/daily', { title, objects: api.objects(), scene: await pack(api.scene(title || 'daily')), gif });
          // posted: out of the program (back to the feed, or to the new post)
          setTimeout(() => globalThis.SPIDER_DEVVIT?.leave(r.url), 1200);
          return `daily: posted "${r.title}"`;
        },
      },
    ],
  };
})();
