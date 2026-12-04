'use strict';

// Mindmaps: Übersicht aller Miro-Boards (Vorschau) und Einzelansicht im Vollbild-Dialog.
// Benötigt miroboards.js (vorher geladen). Die Boards selbst brauchen eine Internetverbindung.
{
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // Aus dem Freigabelink die Einbettungsadresse machen (nur Ansicht, ohne Miro-Bedienleisten)
  const embedUrl = url => {
    const id = url.match(/\/board\/([^/?]+)/)?.[1];
    return id ? `https://miro.com/app/live-embed/${id}/?embedMode=view_only_without_ui&autoplay=true` : url;
  };

  const boards = Object.entries(MIRO_BOARDS).map(([name, url]) => ({ name, url, embed: embedUrl(url) }));
  const view = $('#board-view');
  const frame = $('#board-frame');
  let index = 0;

  // Übersicht: Die Vorschau ist nicht bedienbar; ein Tipp darauf öffnet die Einzelansicht
  $('#boards').innerHTML = boards.map((b, i) => `
    <li class="board-tile">
      <iframe src="${esc(b.embed)}" title="Vorschau ${esc(b.name)}" loading="lazy" tabindex="-1" aria-hidden="true"></iframe>
      <button class="board-open" data-index="${i}" aria-label="${esc(b.name)} groß anzeigen">
        <span class="board-name">${esc(b.name)}</span>
        <span class="board-hint">Antippen zum Vergrößern</span>
      </button>
    </li>`).join('');

  function show() {
    const b = boards[index];
    $('#board-title').textContent = b.name;
    frame.title = `Miro-Board ${b.name}`;
    frame.src = b.embed;
  }

  const step = delta => {
    index = (index + delta + boards.length) % boards.length;
    show();
  };

  $('#boards').addEventListener('click', e => {
    const b = e.target.closest('.board-open');
    if (!b) return;
    index = Number(b.dataset.index);
    show();
    view.showModal();
    document.body.style.overflow = 'hidden';
    $('#board-close').focus({ preventScroll: true });
  });

  $('#board-prev').addEventListener('click', () => step(-1));
  $('#board-next').addEventListener('click', () => step(1));
  $('#board-close').addEventListener('click', () => view.close());
  $('#board-prev').hidden = $('#board-next').hidden = boards.length < 2;

  // Schließen per Escape erledigt <dialog> selbst
  view.addEventListener('close', () => {
    frame.removeAttribute('src');
    document.body.style.overflow = '';
    $(`.board-open[data-index="${index}"]`)?.focus({ preventScroll: true });
  });

  // Hinweis, wenn keine Internetverbindung besteht
  const updateOnline = () => { $('#offline-note').hidden = navigator.onLine; };
  addEventListener('online', updateOnline);
  addEventListener('offline', updateOnline);
  updateOnline();
}
