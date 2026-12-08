// The feed card (inline): the app's post opens Spider Paint, a daily post (made with /daily) opens its model in the viewer.
// Kept light: no 3D here, the expanded post does that.
import { requestExpandedMode } from '@devvit/web/client';
import { version } from '../../package.json';

// the app's version on the card (top right), as 3Draft shows it: YY.MM.DD.NNN
const shown = (v) => {
  const [yy, mm, packed] = String(v).split('.').map(Number);
  const pad = (n, w) => String(n).padStart(w, '0');
  return [yy, mm, packed].every(Number.isInteger) ? `${pad(yy, 2)}.${pad(mm, 2)}.${pad(Math.floor(packed / 1000), 2)}.${pad(packed % 1000, 3)}` : String(v);
};

const $ = (id) => document.getElementById(id);
$('ver').textContent = `Spider-Diorama ${shown(version)}`;
$('start').addEventListener('click', (e) => requestExpandedMode(e, 'game'));

const start = async () => {
  try {
    const d = await (await fetch('/api/card')).json();
    if (d.mode === 'daily') {
      if (d.gif) {
        $('pic').src = `data:image/gif;base64,${d.gif}`;
        $('pic').hidden = false;
        document.body.classList.add('pictured');
      }
      $('kicker').textContent = 'Spider-Diorama · daily';
      $('title').textContent = d.title || 'A model';
      $('text').textContent = `by u/${d.author ?? '?'} · ${d.objects ?? '?'} object${d.objects === 1 ? '' : 's'} · look round it in 3D`;
      $('start').textContent = 'View in 3D';
    }
  } catch {
    // (the default text stays)
  }
};
start();
