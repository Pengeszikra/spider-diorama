// The feed card (inline): the app's post opens Spider Paint, a daily post (made with /daily) opens its model in the viewer.
// Kept light: no 3D here, the expanded post does that.
import { requestExpandedMode } from '@devvit/web/client';

const $ = (id) => document.getElementById(id);
$('start').addEventListener('click', (e) => requestExpandedMode(e, 'game'));

const start = async () => {
  try {
    const d = await (await fetch('/api/init')).json();
    if (d.mode === 'daily') {
      $('kicker').textContent = 'Spider Diorama · daily';
      $('title').textContent = d.title || 'A model';
      $('text').textContent = `by u/${d.author ?? '?'} · ${d.objects ?? '?'} object${d.objects === 1 ? '' : 's'} · look round it in 3D`;
      $('start').textContent = 'View in 3D';
    }
  } catch {
    // (the default text stays)
  }
};
start();
