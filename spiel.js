'use strict';

// Logik und Darstellung des Einstiegsspiels. Benötigt data.js (vorher geladen).
// Der Block kapselt alle Hilfsfunktionen und Zustände, damit nichts in den globalen Gültigkeitsbereich gelangt.
{
  const INITIAL = { season: null, form: null, life: null, type: null, goals: [], place: null, time: null };
  const state = structuredClone(INITIAL);
  let shortMode = false;

  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const activeQuestions = () => QUESTIONS.filter(q => !shortMode || q.short);
  const answered = q => q.multi ? state[q.id].length > 0 : state[q.id] != null;
  const list = arr => arr.length < 2 ? arr.join('') : `${arr.slice(0, -1).join(', ')} oder ${arr.at(-1)}`;
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

  function renderQuestions() {
    $('#questions').innerHTML = QUESTIONS.map((q, i) => `
      <div class="q" id="q-${q.id}" data-q="${q.id}">
        <span class="num">${i + 1}</span>
        <h3>${q.title}${q.multi ? '<span class="hint">Mehrfachauswahl</span>' : ''}</h3>
        <div class="chips" role="group" aria-label="${esc(q.title)}">
          ${q.opts.map(([v, l]) => `<button class="chip" id="opt-${q.id}-${v}" data-q="${q.id}" data-v="${v}" aria-pressed="false">${l}</button>`).join('')}
        </div>
      </div>`).join('');
  }

  function sync() {
    const qs = activeQuestions();
    QUESTIONS.forEach((q, i) => {
      const el = $('#q-' + q.id);
      el.hidden = shortMode && !q.short;
      el.querySelector('.num').textContent = qs.indexOf(q) + 1 || i + 1;
      el.classList.toggle('done', answered(q));
      for (const b of el.querySelectorAll('.chip')) {
        const on = q.multi ? state[q.id].includes(b.dataset.v) : state[q.id] === b.dataset.v;
        b.setAttribute('aria-pressed', on);
      }
    });
    const done = qs.filter(answered).length;
    $('#progress-text').textContent = `${done} von ${qs.length}`;
    $('#progress-fill').style.width = `${done / qs.length * 100}%`;
    $('#suggest').disabled = done === 0;
    $('#suggest-note').hidden = done > 0;
  }

  $('#questions').addEventListener('click', e => {
    const b = e.target.closest('.chip');
    if (!b) return;
    const q = QUESTIONS.find(x => x.id === b.dataset.q);
    const { v } = b.dataset;
    if (q.multi) {
      const arr = state[q.id];
      state[q.id] = arr.includes(v) ? arr.filter(x => x !== v) : [...arr, v];
    } else {
      state[q.id] = state[q.id] === v ? null : v;
    }
    sync();
  });

  $('#short-mode').addEventListener('change', e => { shortMode = e.target.checked; sync(); });

  function resetState() {
    Object.assign(state, structuredClone(INITIAL));
    sync();
  }
  $('#reset').addEventListener('click', resetState);

  /* Abgleich */
  function evaluate(p) {
    const qs = activeQuestions().map(q => q.id);
    const use = id => qs.includes(id);
    let score = 0, max = 0, hits = 0, total = 0;
    const misses = [];
    const check = (id, ok, text, fix) => {
      const w = WEIGHT[id] || 1;
      max += w; total++;
      if (ok) { score += w; hits++; } else misses.push({ id, text, fix });
    };
    if (use('season') && state.season) {
      check('season', p.s.includes(state.season),
        `wird im ${list(p.s.map(s => SEASON[s]))} begonnen, nicht im ${SEASON[state.season]}`,
        `Projektstart im ${SEASON[p.s[0]]}`);
    }
    if (use('form') && state.form && state.form !== 'beides') {
      check('form', p.f === state.form,
        p.f === 'samen' ? 'wird aus Samen gezogen, nicht als Zwiebel gesetzt' : 'wird als Zwiebel gesetzt, nicht ausgesät',
        p.f === 'samen' ? 'Samen aussäen' : 'Blumenzwiebeln setzen');
    }
    if (use('life') && state.life && state.life !== 'egal') {
      check('life', p.l === state.life, `ist ${LIFE_SHORT[p.l]}`, `Lebensdauer: ${LIFE_SHORT[p.l]} oder egal`);
    }
    if (use('type') && state.type && state.type !== 'mix') {
      check('type', p.t.includes(state.type), `gehört zu ${list(p.t.map(t => LABEL.type[t]))}`, `Pflanzenart: ${LABEL.type[p.t[0]]}`);
    }
    if (use('goals')) {
      state.goals.forEach(g => check('goals', p.g.includes(g), GOAL_MISS[g], `auf „${LABEL.goals[g]}“ verzichten`));
    }
    if (use('place') && state.place) {
      check('place', p.p.includes(state.place),
        `passt besser an diesen Standort: ${list(p.p.map(x => PLACE_SHORT[x]))}`,
        `Standort: ${LABEL.place[p.p[0]]}`);
    }
    if (use('time') && state.time) {
      const fits = p.w <= MAX_WEEKS[state.time];
      const needed = Object.keys(MAX_WEEKS).find(k => MAX_WEEKS[k] >= p.w) || 'schuljahr';
      check('time', fits, `braucht etwa ${p.w} Wochen bis zum ersten Ergebnis, mehr als ${LABEL.time[state.time]}`,
        `Zeitrahmen: ${LABEL.time[needed]}`);
    }
    return { p, score, max, hits, total, misses, ratio: max ? score / max : 0 };
  }

  function rank() {
    const res = PLANTS.map(evaluate);
    res.sort((a, b) => b.ratio - a.ratio || b.p.g.length - a.p.g.length || a.p.w - b.p.w);
    // Bei "Mischung" oder "Beides": Alternativen aus anderen Bereichen bevorzugen
    const diverse = state.type === 'mix' || state.form === 'beides';
    const best = res[0];
    let alts = res.slice(1);
    if (diverse) {
      const seen = new Set([best.p.t[0] + (state.form === 'beides' ? best.p.f : '')]);
      const picked = [];
      for (const r of alts) {
        const key = r.p.t[0] + (state.form === 'beides' ? r.p.f : '');
        if (!seen.has(key)) { seen.add(key); picked.push(r); }
        if (picked.length === 2) break;
      }
      alts = picked.length === 2 ? picked : alts;
    }
    return { best, alts: alts.slice(0, 2) };
  }

  /* Darstellung */
  const slug = name => name.toLowerCase().replaceAll('ä', 'ae').replaceAll('ö', 'oe').replaceAll('ü', 'ue').replaceAll('ß', 'ss');
  const imgSrc = p => `images/${slug(p.n)}.jpg`;
  const thumb = p => `<img class="thumb" src="${imgSrc(p)}" alt="" loading="lazy">`;
  const photo = p => `<figure class="photo">
      <img src="${imgSrc(p)}" alt="${esc(p.n)}">
      <figcaption>Die Illustration wurde mit KI erstellt.</figcaption>
    </figure>`;

  function tags(p) {
    return [
      'Start: ' + list(p.s.length === 4 ? ['ganzjährig'] : p.s.map(s => SEASON[s])),
      p.f === 'samen' ? 'Samen' : 'Zwiebel',
      LIFE_SHORT[p.l],
      p.t.map(t => TYPE_SHORT[t]).join(' / '),
      `ca. ${p.w} ${p.w === 1 ? 'Woche' : 'Wochen'} bis zum Ergebnis`,
    ].map(t => `<span class="tag">${t}</span>`).join('');
  }

  function choiceSummary() {
    return activeQuestions().filter(answered).map(q =>
      q.multi ? state[q.id].map(v => `<span>${LABEL[q.id][v]}</span>`).join('') : `<span>${LABEL[q.id][state[q.id]]}</span>`
    ).join('');
  }

  function showResult(r, alts) {
    const { p } = r;
    const perfect = r.misses.length === 0;
    const intro = perfect
      ? 'Für euer Projekt empfehle ich euch …'
      : 'Alles auf einmal passt nicht ganz. Am nächsten kommt …';
    const dots = Array.from({ length: r.total }, (_, i) => `<i class="${i < r.hits ? 'on' : ''}"></i>`).join('');

    $('#result').innerHTML = `
      <div class="advisor">
        <span class="avatar" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="var(--ink)" stroke-width="2" stroke-linecap="round"><path d="M12 21V11"/><path d="M12 13c0-4 3-6 7-6 0 4-3 6-7 6Z" fill="var(--ink)"/><path d="M12 15c0-3-2-5-6-5 0 3 2 5 6 5Z" fill="var(--ink)"/></svg></span>
        <p>${intro}</p>
      </div>
      <div class="result">
        ${photo(p)}
        <div class="result-main">
          <h2>${p.n}</h2>
          ${r.total ? `<div class="score"><span class="dots">${dots}</span><span>${r.hits} von ${r.total} Wünschen erfüllt</span></div>` : ''}
          <div class="tags">${tags(p)}</div>
          <p class="why">${p.why}</p>
          ${p.warn ? `<div class="callout"><strong>Achtung</strong>${p.warn}</div>` : ''}
          ${p.note ? `<p class="plain-note">${p.note}</p>` : ''}
          ${perfect ? '' : `<div class="callout"><strong>Realitätscheck</strong>${p.n}: ${r.misses.map(m => m.text).join('; ')}.
            <ul>${[...new Set(r.misses.map(m => m.fix))].map(f => `<li>Damit es passt: ${f}</li>`).join('')}</ul></div>`}
        </div>
      </div>

      <!-- <h3 class="eyebrow section-label">Eure Auswahl</h3> -->
      <div class="choice-sum">${choiceSummary()}</div>

      ${alts.length ? `<h3 class="eyebrow section-label">Ebenfalls passend</h3>
      <div class="alts">${alts.map((a, i) => `
        <button class="alt" data-alt="${i}">${thumb(a.p)}<div><b>${a.p.n}</b><span>${a.hits} von ${a.total} Wünschen · ca. ${a.p.w} Wo.</span></div></button>`).join('')}
      </div>` : ''}

      <div class="result-actions">
        <button class="btn" id="back">Auswahl ändern</button>
        <button class="btn primary" id="new-round">Neustart</button>
      </div>`;

    current = { r, alts };
  }

  let current = null;
  $('#result').addEventListener('click', e => {
    const alt = e.target.closest('.alt');
    if (alt) {
      const { r, alts } = current;
      const chosen = alts[Number(alt.dataset.alt)];
      showResult(chosen, [r, ...alts.filter(a => a !== chosen)]);
      $('#overlay').scrollTop = 0;
    } else if (e.target.closest('#back')) {
      $('#overlay').close();
    } else if (e.target.closest('#new-round')) {
      resetState();
      $('#overlay').close();
      setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 100);
    }
  });

  let run = 0;
  let lastTrigger = null;
  function openOverlay({ searching }) {
    lastTrigger = document.activeElement;
    $('#searching').hidden = !searching;
    $('#result').hidden = searching;
    $('#overlay').showModal();
    document.body.style.overflow = 'hidden';
  }

  $('#suggest').addEventListener('click', async () => {
    const id = ++run;
    const { best, alts } = rank();
    openOverlay({ searching: true });
    await wait(matchMedia('(prefers-reduced-motion: reduce)').matches ? 300 : 1900);
    if (id !== run || !$('#overlay').open) return;
    showResult(best, alts);
    $('#searching').hidden = true;
    $('#result').hidden = false;
    $('#back').focus();
  });

  // Schließen per Escape erledigt <dialog> selbst
  $('#overlay').addEventListener('close', () => {
    run++;
    document.body.style.overflow = '';
    lastTrigger?.focus();
  });

  /* Testansicht: jede Pflanze direkt öffnen, nur mit ?katalog=1 sichtbar */
  $('#catalog').hidden = new URLSearchParams(location.search).get('katalog') !== '1';
  $('#catalog-grid').innerHTML = [...PLANTS]
    .sort((a, b) => a.n.localeCompare(b.n, 'de'))
    .map(p => `<button class="alt" data-plant="${esc(p.n)}">${thumb(p)}<b>${p.n}</b></button>`)
    .join('');
  $('#catalog-grid').addEventListener('click', e => {
    const b = e.target.closest('[data-plant]');
    if (!b) return;
    run++;
    showResult(evaluate(PLANTS.find(p => p.n === b.dataset.plant)), []);
    openOverlay({ searching: false });
    $('#back').focus();
  });

  /* Navigation */
  $('nav').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    for (const x of $$('nav button')) x.setAttribute('aria-selected', x === b);
    for (const v of $$('.view')) v.hidden = v.id !== `view-${b.dataset.view}`;
  });

  /* Timer */
  const TIMER_START = 180;
  const timer = { left: TIMER_START, endsAt: null, tick: null };
  const fmt = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  function drawTimer() {
    $('#timer-display').textContent = fmt(timer.left);
    $('#timer-display').classList.toggle('end', timer.left === 0);
    $('#timer-toggle').textContent = timer.tick ? 'Pause' : timer.left === TIMER_START ? 'Start' : 'Weiter';
  }
  function stopTimer() {
    clearInterval(timer.tick);
    timer.tick = null;
  }
  $('#timer-toggle').addEventListener('click', () => {
    if (timer.tick) stopTimer();
    else if (timer.left > 0) {
      timer.endsAt = Date.now() + timer.left * 1000;
      timer.tick = setInterval(() => {
        timer.left = Math.max(0, Math.ceil((timer.endsAt - Date.now()) / 1000));
        if (timer.left === 0) stopTimer();
        drawTimer();
      }, 250);
    }
    drawTimer();
  });
  $('#timer-reset').addEventListener('click', () => { stopTimer(); timer.left = TIMER_START; drawTimer(); });

  renderQuestions();
  sync();
}
