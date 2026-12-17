'use strict';

// Diashow für Präsentation und Fotos: Bilder aus folien.js (FOLIEN) bzw. fotos.js (FOTOS),
// automatischer Wechsel, Pfeile, Wischen und Tastatur. Die Bezeichnung (Folie/Foto) steht in <body data-label>.
{
  const DAUER = 5000; // Anzeigedauer pro Folie in ms

  const slidesEl = document.getElementById('slides');
  const progressEl = document.getElementById('progress');
  const prevBtn = document.getElementById('prev');
  const nextBtn = document.getElementById('next');

  const folien = typeof FOTOS !== 'undefined' ? FOTOS : typeof FOLIEN !== 'undefined' ? FOLIEN : [];
  const label = document.body.dataset.label ?? 'Folie';
  const anzahl = folien.length;
  let aktuell = 0;
  let laufend = null; // Animation des aktuellen Fortschrittssegments

  slidesEl.innerHTML = folien
    .map((src, i) => `<img src="${src}" alt="${label} ${i + 1} von ${anzahl}" decoding="async" draggable="false">`)
    .join('');
  progressEl.innerHTML = folien.map(() => '<span class="progress-seg"><span class="fill"></span></span>').join('');
  progressEl.setAttribute('aria-valuemax', anzahl);

  const bilder = [...slidesEl.children];
  const segmente = [...progressEl.children];

  const zeige = (index) => {
    if (!anzahl) return;
    aktuell = (index + anzahl) % anzahl;

    bilder.forEach((img, i) => {
      img.classList.toggle('is-active', i === aktuell);
      img.setAttribute('aria-hidden', i !== aktuell);
    });
    segmente.forEach((seg, i) => seg.classList.toggle('is-done', i < aktuell));
    progressEl.setAttribute('aria-valuenow', aktuell + 1);
    progressEl.setAttribute('aria-valuetext', `${label} ${aktuell + 1} von ${anzahl}`);

    // Fortschritt des aktuellen Segments läuft über die Anzeigedauer, danach folgt die nächste Folie
    laufend?.cancel();
    const fill = segmente[aktuell].querySelector('.fill');
    laufend = fill.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], {
      duration: DAUER,
      easing: 'linear',
      fill: 'forwards',
    });
    laufend.onfinish = () => zeige(aktuell + 1);
  };

  prevBtn.addEventListener('click', () => zeige(aktuell - 1));
  nextBtn.addEventListener('click', () => zeige(aktuell + 1));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
      e.preventDefault();
      zeige(aktuell + 1);
    } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
      e.preventDefault();
      zeige(aktuell - 1);
    }
  });

  // Wischen nach links oder rechts auf dem Touchscreen
  let startX = null;
  slidesEl.addEventListener('pointerdown', (e) => { startX = e.clientX; });
  slidesEl.addEventListener('pointerup', (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    startX = null;
    if (Math.abs(dx) > 60) zeige(aktuell + (dx < 0 ? 1 : -1));
  });

  // Im Hintergrund (anderer Tab) nicht weiterblättern
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) laufend?.pause();
    else laufend?.play();
  });

  zeige(0);
}
