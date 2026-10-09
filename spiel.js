'use strict';

const SEASON = { fruehling: 'Frühling', sommer: 'Sommer', herbst: 'Herbst', winter: 'Winter' };
const ALL = Object.keys(SEASON);

const QUESTIONS = [
  { id: 'season', title: 'Wann startet euer Projekt?', short: true,
    opts: [['fruehling', 'Frühling'], ['sommer', 'Sommer'], ['herbst', 'Herbst'], ['winter', 'Winter']] },
  { id: 'form', title: 'Was möchtet ihr pflanzen?', short: true,
    opts: [['samen', 'Samen aussäen'], ['zwiebel', 'Blumenzwiebeln setzen'], ['beides', 'Beides kombinieren']] },
  { id: 'life', title: 'Wie lange sollen die Pflanzen leben?', short: true,
    opts: [['einjaehrig', 'Einjährig'], ['zweijaehrig', 'Zweijährig'], ['mehrjaehrig', 'Mehrjährig'], ['egal', 'Egal']] },
  { id: 'type', title: 'Was soll wachsen?', short: true,
    opts: [['blumen', 'Blumen und Zierpflanzen'], ['gemuese', 'Gemüse'], ['obst', 'Obst'], ['kraeuter', 'Kräuter'], ['mix', 'Eine Mischung']] },
  { id: 'goals', title: 'Was ist euch besonders wichtig?', short: true, multi: true,
    opts: [['bienen', 'Bienen- und insektenfreundlich'], ['essbar', 'Essbar und für einen gemeinsamen Salat geeignet'], ['bunt', 'Bunte Blüten'], ['schnell', 'Schnelles Wachstum und sichtbare Erfolge'], ['pflegeleicht', 'Pflegeleicht und robust'], ['duft', 'Duftende Pflanzen']] },
  { id: 'place', title: 'Wo sollen die Pflanzen wachsen?',
    opts: [['fensterbank', 'Auf der Fensterbank'], ['licht', 'Im Klassenraum mit Pflanzenlicht'], ['garten', 'Im Schulgarten'], ['kuebel', 'In Kübeln auf dem Schulhof']] },
  { id: 'time', title: 'Wie viel Zeit habt ihr?',
    opts: [['kurz', '2–4 Wochen'], ['halbjahr', 'Ein Schulhalbjahr'], ['schuljahr', 'Ein ganzes Schuljahr']] },
];
const LABEL = {};
QUESTIONS.forEach(q => { LABEL[q.id] = Object.fromEntries(q.opts); });
const MAX_WEEKS = { kurz: 4, halbjahr: 20, schuljahr: 40 };
const TYPE_SHORT = { blumen: 'Blume', gemuese: 'Gemüse', obst: 'Obst', kraeuter: 'Kraut' };
const LIFE_SHORT = { einjaehrig: 'einjährig', zweijaehrig: 'zweijährig', mehrjaehrig: 'mehrjährig' };
const PLACE_SHORT = { fensterbank: 'Fensterbank', licht: 'Pflanzenlicht', garten: 'Schulgarten', kuebel: 'Kübel' };
const GOAL_MISS = {
  bienen: 'ist für Insekten nicht besonders interessant',
  essbar: 'ist nicht für den Salat geeignet',
  bunt: 'hat keine auffälligen Blüten',
  schnell: 'wächst eher langsam',
  pflegeleicht: 'braucht etwas mehr Pflege',
  duft: 'duftet kaum',
};
const WEIGHT = { season: 3, place: 2, time: 2, type: 2, form: 1, life: 1 };

// s: Projektstart · f: Samen/Zwiebel · l: Lebensdauer · t: Art · g: Nutzen · p: Standort · w: Wochen bis zum ersten Ergebnis
const PLANTS = [
  { n: 'Gartenkresse', s: ALL, f: 'samen', l: 'einjaehrig', t: ['kraeuter'], g: ['essbar', 'schnell', 'pflegeleicht'], p: ['fensterbank', 'licht'], w: 1,
    why: 'Keimt nach ein bis zwei Tagen und ist nach etwa einer Woche erntereif. Perfekt für ein kurzes Projekt auf einer hellen Fensterbank.' },
  { n: 'Erbsensprossen', s: ALL, f: 'samen', l: 'einjaehrig', t: ['gemuese'], g: ['essbar', 'schnell', 'pflegeleicht'], p: ['fensterbank', 'licht'], w: 3,
    why: 'Erbsen dicht in Erde säen und die jungen Triebe nach zwei bis drei Wochen abschneiden. Funktioniert auch mitten im Winter.' },
  { n: 'Radieschen', s: ['fruehling', 'sommer'], f: 'samen', l: 'einjaehrig', t: ['gemuese'], g: ['essbar', 'schnell', 'pflegeleicht'], p: ['garten', 'kuebel', 'licht'], w: 5,
    why: 'Radieschen keimen schnell und können unter guten Bedingungen schon nach etwa 4–6 Wochen geerntet werden.' },
  { n: 'Pflücksalat', s: ['fruehling', 'sommer'], f: 'samen', l: 'einjaehrig', t: ['gemuese'], g: ['essbar', 'schnell', 'pflegeleicht'], p: ['garten', 'kuebel', 'licht', 'fensterbank'], w: 4,
    why: 'Je nach Sorte lassen sich schon nach wenigen Wochen die ersten Blätter ernten. Ideal für ein gemeinsames Salatprojekt.' },
  { n: 'Feldsalat', s: ['sommer', 'herbst'], f: 'samen', l: 'einjaehrig', t: ['gemuese'], g: ['essbar', 'pflegeleicht'], p: ['garten', 'kuebel'], w: 10,
    why: 'Wird im Spätsommer oder Frühherbst gesät und verträgt Kälte. Interessant für ein Herbstprojekt mit Salat zum Abschluss.' },
  { n: 'Cocktailtomate', s: ['fruehling'], f: 'samen', l: 'einjaehrig', t: ['gemuese'], g: ['essbar'], p: ['garten', 'kuebel'], w: 16,
    why: 'Ab März drinnen vorziehen, nach den letzten Frösten ins Freie. Ideal für einen gemeinsamen Sommersalat.',
    note: 'Braucht viel Sonne und Wärme. Die Haupternte fällt oft in die Sommerferien.' },
  { n: 'Snackgurke', s: ['fruehling'], f: 'samen', l: 'einjaehrig', t: ['gemuese'], g: ['essbar'], p: ['garten', 'kuebel'], w: 10,
    why: 'Ab April drinnen vorziehen, ab Mitte Mai frostfrei auspflanzen. Kompakte Sorten passen auch in große Kübel.' },
  { n: 'Snackpaprika', s: ['winter', 'fruehling'], f: 'samen', l: 'einjaehrig', t: ['gemuese'], g: ['essbar'], p: ['kuebel', 'licht', 'garten'], w: 20,
    why: 'Ab Februar oder März warm vorziehen. Braucht lange bis zur Ernte und passt daher zu einem längeren Projekt.' },
  { n: 'Möhre', s: ['fruehling'], f: 'samen', l: 'zweijaehrig', t: ['gemuese'], g: ['essbar', 'pflegeleicht'], p: ['garten', 'kuebel'], w: 12,
    why: 'Direktsaat ins Beet oder in einen tiefen Kübel. Spannend, weil das Wachstum der Wurzel lange unter der Erde stattfindet.',
    note: 'Botanisch zweijährig, geerntet wird aber schon im ersten Jahr.' },
  { n: 'Zuckererbse', s: ['fruehling'], f: 'samen', l: 'einjaehrig', t: ['gemuese'], g: ['essbar', 'schnell'], p: ['garten', 'kuebel'], w: 10,
    why: 'Gut für die Beobachtung von Keimung, Ranken, Blüten und Schoten. Die jungen Schoten sind roh essbar.',
    note: 'Braucht eine Rankhilfe.' },
  { n: 'Buschbohne', s: ['fruehling', 'sommer'], f: 'samen', l: 'einjaehrig', t: ['gemuese'], g: ['essbar', 'schnell'], p: ['garten', 'kuebel'], w: 9,
    why: 'Ab Mitte Mai ins Freie säen. Große Samen und eine gut beobachtbare Keimung.',
    warn: 'Rohe Bohnen sind giftig und nur gekocht essbar.' },
  { n: 'Zucchini', s: ['fruehling'], f: 'samen', l: 'einjaehrig', t: ['gemuese'], g: ['essbar', 'schnell', 'bunt'], p: ['garten'], w: 8,
    why: 'Große Blätter, auffällige gelbe Blüten und schnell wachsende Früchte.',
    note: 'Braucht viel Platz.' },
  { n: 'Kohlrabi', s: ['fruehling', 'sommer'], f: 'samen', l: 'zweijaehrig', t: ['gemuese'], g: ['essbar'], p: ['garten', 'kuebel'], w: 9,
    why: 'Die Verdickung des Stängels lässt sich über mehrere Wochen gut beobachten und messen.' },
  { n: 'Steckzwiebel', s: ['fruehling'], f: 'zwiebel', l: 'zweijaehrig', t: ['gemuese'], g: ['essbar', 'pflegeleicht'], p: ['garten', 'kuebel'], w: 14,
    why: 'Kleine Steckzwiebeln werden im Frühjahr gesetzt und wachsen bis zum Sommer zu Speisezwiebeln heran.' },
  { n: 'Knoblauch', s: ['herbst'], f: 'zwiebel', l: 'mehrjaehrig', t: ['gemuese', 'kraeuter'], g: ['essbar', 'pflegeleicht'], p: ['garten', 'kuebel'], w: 36,
    why: 'Einzelne Zehen im Oktober stecken, im Frühsommer ernten. Ein Projekt, das das ganze Schuljahr begleitet.' },
  { n: 'Schnittlauch', s: ['fruehling'], f: 'samen', l: 'mehrjaehrig', t: ['kraeuter'], g: ['essbar', 'bienen', 'pflegeleicht'], p: ['fensterbank', 'licht', 'garten', 'kuebel'], w: 7,
    why: 'Für Kräuterquark oder Salat. Blühender Schnittlauch lockt Bienen und Hummeln an.' },
  { n: 'Schnittknoblauch', s: ['fruehling'], f: 'samen', l: 'mehrjaehrig', t: ['kraeuter'], g: ['essbar', 'bienen', 'duft', 'pflegeleicht'], p: ['fensterbank', 'licht', 'garten', 'kuebel'], w: 9,
    why: 'Schmeckt mild nach Knoblauch und bildet im Spätsommer weiße, duftende Blüten für Insekten.' },
  { n: 'Basilikum', s: ['fruehling', 'sommer'], f: 'samen', l: 'einjaehrig', t: ['kraeuter'], g: ['essbar', 'duft'], p: ['fensterbank', 'licht', 'kuebel'], w: 6,
    why: 'Duftet intensiv und passt zu Tomaten. Wächst warm und hell am besten, also gut für drinnen.' },
  { n: 'Pfefferminze', s: ['fruehling'], f: 'samen', l: 'mehrjaehrig', t: ['kraeuter'], g: ['duft', 'essbar', 'pflegeleicht', 'bienen'], p: ['kuebel', 'garten', 'fensterbank', 'licht'], w: 10,
    why: 'Robust, wüchsig und duftend. Die frischen Blätter reichen für Tee oder Minzwasser.',
    note: 'Breitet sich stark aus, daher am besten im eigenen Topf.' },
  { n: 'Monatserdbeere', s: ['winter', 'fruehling'], f: 'samen', l: 'mehrjaehrig', t: ['obst'], g: ['essbar', 'pflegeleicht'], p: ['kuebel', 'garten', 'fensterbank', 'licht'], w: 20,
    why: 'Trägt vom Frühsommer bis in den Herbst kleine, aromatische Früchte und braucht wenig Platz.' },
  { n: 'Physalis', s: ['winter', 'fruehling'], f: 'samen', l: 'einjaehrig', t: ['obst'], g: ['essbar'], p: ['kuebel', 'garten'], w: 22,
    why: 'Die Früchte wachsen in kleinen Lampions heran, was Kinder gern beobachten.',
    note: 'Lange Kulturzeit, die Ernte beginnt im Spätsommer.' },
  { n: 'Ringelblume', s: ['fruehling', 'sommer'], f: 'samen', l: 'einjaehrig', t: ['blumen'], g: ['bienen', 'bunt', 'pflegeleicht', 'essbar'], p: ['garten', 'kuebel'], w: 8,
    why: 'Pflegeleicht und gut geeignet, um Blüten und Insekten zu beobachten. Die Blütenblätter sind essbar.' },
  { n: 'Sonnenblume', s: ['fruehling'], f: 'samen', l: 'einjaehrig', t: ['blumen'], g: ['bienen', 'bunt', 'schnell'], p: ['garten', 'kuebel'], w: 10,
    why: 'Besonders gut, um das Höhenwachstum regelmäßig zu messen und zu dokumentieren.' },
  { n: 'Kapuzinerkresse', s: ['fruehling'], f: 'samen', l: 'einjaehrig', t: ['blumen'], g: ['essbar', 'bienen', 'bunt', 'schnell', 'pflegeleicht'], p: ['garten', 'kuebel', 'fensterbank'], w: 7,
    why: 'Ideal für einen bunten Salat mit essbaren Blüten und Blättern.' },
  { n: 'Phacelia', s: ['fruehling', 'sommer'], f: 'samen', l: 'einjaehrig', t: ['blumen'], g: ['bienen', 'schnell', 'pflegeleicht', 'bunt'], p: ['garten'], w: 7,
    why: 'Wird auch „Bienenfreund“ genannt. Die violetten Blüten ziehen sehr viele Insekten an.' },
  { n: 'Lavendel', s: ['fruehling'], f: 'samen', l: 'mehrjaehrig', t: ['blumen', 'kraeuter'], g: ['bienen', 'duft', 'pflegeleicht'], p: ['garten', 'kuebel'], w: 30,
    why: 'Duftet stark, lockt Bienen an und kommt mit wenig Wasser aus.',
    note: 'Aus Samen gezogen blüht Lavendel oft erst im zweiten Jahr.' },
  { n: 'Vergissmeinnicht', s: ['sommer'], f: 'samen', l: 'zweijaehrig', t: ['blumen'], g: ['bienen', 'bunt', 'pflegeleicht'], p: ['garten', 'kuebel'], w: 34,
    why: 'Im Sommer gesät, blüht es im folgenden Frühling. Ein gutes Beispiel für eine zweijährige Pflanze.' },
  { n: 'Krokus', s: ['herbst'], f: 'zwiebel', l: 'mehrjaehrig', t: ['blumen'], g: ['bienen', 'bunt', 'pflegeleicht'], p: ['garten', 'kuebel'], w: 22,
    why: 'Für die Beobachtung der ersten Blüten nach dem Winter. Eine frühe Nahrungsquelle für Bienen.',
    note: 'Botanisch eine Knolle, umgangssprachlich eine Blumenzwiebel.' },
  { n: 'Narzisse', s: ['herbst'], f: 'zwiebel', l: 'mehrjaehrig', t: ['blumen'], g: ['bunt', 'pflegeleicht', 'duft'], p: ['garten', 'kuebel'], w: 24,
    why: 'Gut für ein längerfristiges Projekt von Herbst bis Frühling.',
    warn: 'Giftig, nicht für den Verzehr geeignet.' },
  { n: 'Tulpe', s: ['herbst'], f: 'zwiebel', l: 'mehrjaehrig', t: ['blumen'], g: ['bunt'], p: ['garten', 'kuebel'], w: 26,
    why: 'Im Herbst gesetzt, blüht sie im April. Viele Farben stehen zur Auswahl.' },
  { n: 'Hyazinthe', s: ['herbst', 'winter'], f: 'zwiebel', l: 'mehrjaehrig', t: ['blumen'], g: ['duft', 'bunt'], p: ['fensterbank', 'licht'], w: 10,
    why: 'Im Glas auf der Fensterbank getrieben, sieht man Wurzeln, Trieb und Blüte gleichzeitig.',
    warn: 'Die Zwiebeln können die Haut reizen. Beim Setzen Handschuhe tragen.' },
  { n: 'Amaryllis', s: ['herbst', 'winter'], f: 'zwiebel', l: 'mehrjaehrig', t: ['blumen'], g: ['bunt', 'schnell', 'pflegeleicht'], p: ['fensterbank', 'licht'], w: 7,
    why: 'Der Blütenstiel wächst oft mehrere Zentimeter am Tag. Ideal zum Messen in der dunklen Jahreszeit.',
    warn: 'Alle Pflanzenteile sind giftig.' },
];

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
// Fotos: Wikimedia Commons, Lizenzangaben siehe images/credits.json
const PHOTO_CREDITS = {
  amaryllis: {"author": "Daniel Macher", "license": "CC BY-SA 2.0", "url": "https://creativecommons.org/licenses/by-sa/2.0", "source": "https://commons.wikimedia.org/wiki/File:Hippeastrum_Gilmar.jpg"},
  basilikum: {"author": "H. Zell", "license": "CC BY-SA 3.0", "url": "https://creativecommons.org/licenses/by-sa/3.0", "source": "https://commons.wikimedia.org/wiki/File:Ocimum_basilicum_001.JPG"},
  buschbohne: {"author": "unbekannt (siehe Quelle)", "license": "CC BY-SA 3.0", "url": "http://creativecommons.org/licenses/by-sa/3.0/", "source": "https://commons.wikimedia.org/wiki/File:Phaseolus_vulgaris.jpg"},
  cocktailtomate: {"author": "Leon Brooks", "license": "Public domain", "url": "", "source": "https://commons.wikimedia.org/wiki/File:Cherry_tomatoes_plant.jpg"},
  erbsensprossen: {"author": "Idéalités", "license": "CC BY-SA 4.0", "url": "https://creativecommons.org/licenses/by-sa/4.0", "source": "https://commons.wikimedia.org/wiki/File:Pea_shoots.jpg"},
  feldsalat: {"author": "unbekannt (siehe Quelle)", "license": "CC BY-SA 3.0", "url": "http://creativecommons.org/licenses/by-sa/3.0/", "source": "https://commons.wikimedia.org/wiki/File:Corn_salad,_spring,_close_up.JPG"},
  gartenkresse: {"author": "Optograph", "license": "CC BY-SA 3.0", "url": "https://creativecommons.org/licenses/by-sa/3.0", "source": "https://commons.wikimedia.org/wiki/File:Garden_Cress.jpg"},
  hyazinthe: {"author": "Uoaei1", "license": "CC BY-SA 3.0", "url": "https://creativecommons.org/licenses/by-sa/3.0", "source": "https://commons.wikimedia.org/wiki/File:Hyacinthus_orientalis_Bl%C3%BCte_01.JPG"},
  kapuzinerkresse: {"author": "Wouter Hagens", "license": "Public domain", "url": "", "source": "https://commons.wikimedia.org/wiki/File:Tropaeolum_majus_A.jpg"},
  knoblauch: {"author": "Ivar Leidus", "license": "CC BY-SA 4.0", "url": "https://creativecommons.org/licenses/by-sa/4.0", "source": "https://commons.wikimedia.org/wiki/File:Garlic_bulbs_and_cloves.jpg"},
  kohlrabi: {"author": "Rasbak", "license": "CC BY-SA 3.0", "url": "http://creativecommons.org/licenses/by-sa/3.0/", "source": "https://commons.wikimedia.org/wiki/File:Koolrabi_(Brassica_oleracea_convar._acephala_alef._var._gongylodes).jpg"},
  krokus: {"author": "Uoaei1", "license": "CC BY-SA 4.0", "url": "https://creativecommons.org/licenses/by-sa/4.0", "source": "https://commons.wikimedia.org/wiki/File:Crocus_vernus_20150308.jpg"},
  lavendel: {"author": "Robert Brink", "license": "CC0", "url": "http://creativecommons.org/publicdomain/zero/1.0/deed.en", "source": "https://commons.wikimedia.org/wiki/File:Lavender_field_in_bloom.jpg"},
  moehre: {"author": "Kander", "license": "Public domain", "url": "", "source": "https://commons.wikimedia.org/wiki/File:Carrots.JPG"},
  monatserdbeere: {"author": "Ermell", "license": "CC BY-SA 4.0", "url": "https://creativecommons.org/licenses/by-sa/4.0", "source": "https://commons.wikimedia.org/wiki/File:Walderdbeere_Frucht-20210617-RM-124006.jpg"},
  narzisse: {"author": "Pierre Poschadel", "license": "CC BY-SA 4.0", "url": "https://creativecommons.org/licenses/by-sa/4.0", "source": "https://commons.wikimedia.org/wiki/File:Avilly-Saint-L%C3%A9onard_(60),_fleurissement_des_jonquilles_dans_la_for%C3%AAt_de_Chantilly_2.JPG"},
  pfefferminze: {"author": "Rillke", "license": "CC BY-SA 3.0", "url": "https://creativecommons.org/licenses/by-sa/3.0", "source": "https://commons.wikimedia.org/wiki/File:Field_of_Mentha_x_piperita_04.jpg"},
  pfluecksalat: {"author": "Frank C. Müller, Baden-Baden", "license": "CC BY-SA 4.0", "url": "https://creativecommons.org/licenses/by-sa/4.0", "source": "https://commons.wikimedia.org/wiki/File:Salat_Lollo_Bionda_(fcm).jpg"},
  phacelia: {"author": "Hayden Soloviev", "license": "CC BY 4.0", "url": "https://creativecommons.org/licenses/by/4.0", "source": "https://commons.wikimedia.org/wiki/File:Phacelia_tanacetifolia_in_bloom,_Souris,_PEI,_July_2025.jpg"},
  physalis: {"author": "mw", "license": "CC BY-SA 3.0", "url": "http://creativecommons.org/licenses/by-sa/3.0/", "source": "https://commons.wikimedia.org/wiki/File:Physalis_peruviana-Bluete.jpg"},
  radieschen: {"author": "Rasbak", "license": "CC BY-SA 3.0", "url": "http://creativecommons.org/licenses/by-sa/3.0/", "source": "https://commons.wikimedia.org/wiki/File:Radijs_planten_(Raphanus_sativus_subsp._sativus).jpg"},
  ringelblume: {"author": "Ermell", "license": "CC BY-SA 4.0", "url": "https://creativecommons.org/licenses/by-sa/4.0", "source": "https://commons.wikimedia.org/wiki/File:Ringelblume_(Calendula_officinalis)_Bl%C3%BCte_focus_stack-20220619-RM-165610.jpg"},
  schnittknoblauch: {"author": "Kurt Stüber", "license": "CC BY-SA 3.0", "url": "http://creativecommons.org/licenses/by-sa/3.0/", "source": "https://commons.wikimedia.org/wiki/File:Allium_tuberosum1.jpg"},
  schnittlauch: {"author": "User:Tigerente", "license": "CC BY 2.5", "url": "https://creativecommons.org/licenses/by/2.5", "source": "https://commons.wikimedia.org/wiki/File:Allium_schoenoprasum_var_alpinum.jpg"},
  snackgurke: {"author": "Bff", "license": "CC BY-SA 3.0", "url": "https://creativecommons.org/licenses/by-sa/3.0", "source": "https://commons.wikimedia.org/wiki/File:Cucumis_sativus20090812_496.jpg"},
  snackpaprika: {"author": "H. Zell", "license": "CC BY-SA 3.0", "url": "https://creativecommons.org/licenses/by-sa/3.0", "source": "https://commons.wikimedia.org/wiki/File:Capsicum_annuum_003.JPG"},
  sonnenblume: {"author": "Michael Hoelzl", "license": "Public domain", "url": "", "source": "https://commons.wikimedia.org/wiki/File:2010_sonnenblume_(Helianthus_annuus).JPG"},
  steckzwiebel: {"author": "Acabashi", "license": "CC BY-SA 4.0", "url": "https://creativecommons.org/licenses/by-sa/4.0", "source": "https://commons.wikimedia.org/wiki/File:Common_onion_harvested_at_Goodnestone_Park_Kent_England.jpg"},
  tulpe: {"author": "John O'Neill", "license": "CC BY-SA 3.0", "url": "http://creativecommons.org/licenses/by-sa/3.0/", "source": "https://commons.wikimedia.org/wiki/File:Tulipa_suaveolens_floriade_to_Canberra.jpg"},
  vergissmeinnicht: {"author": "unbekannt (siehe Quelle)", "license": "CC BY-SA 3.0", "url": "http://creativecommons.org/licenses/by-sa/3.0/", "source": "https://commons.wikimedia.org/wiki/File:Myosotis.sylvatica(01).jpg"},
  zucchini: {"author": "Silar", "license": "CC BY-SA 4.0", "url": "https://creativecommons.org/licenses/by-sa/4.0", "source": "https://commons.wikimedia.org/wiki/File:0.2014_Cucurbita_pepo_subsp._pepo_convar._giromontiina_-_Sanok.JPG"},
  zuckererbse: {"author": "Rasbak", "license": "CC BY-SA 3.0", "url": "http://creativecommons.org/licenses/by-sa/3.0/", "source": "https://commons.wikimedia.org/wiki/File:Peultjes_peultjes_Pisum_sativum_mange-tout.jpg"},
};
const slug = name => name.toLowerCase().replaceAll('ä', 'ae').replaceAll('ö', 'oe').replaceAll('ü', 'ue').replaceAll('ß', 'ss');
const imgSrc = p => `images/${slug(p.n)}.jpg`;
const thumb = p => `<img class="thumb" src="${imgSrc(p)}" alt="" loading="lazy">`;
function photo(p) {
  const c = PHOTO_CREDITS[slug(p.n)];
  const license = c.url ? `<a href="${c.url}" target="_blank" rel="noopener">${c.license}</a>` : c.license;
  return `<figure class="photo">
    <img src="${imgSrc(p)}" alt="${esc(p.n)}">
    <figcaption>Foto: <a href="${c.source}" target="_blank" rel="noopener">${esc(c.author)}</a>, ${license}, Wikimedia Commons</figcaption>
  </figure>`;
}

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
      <p><b>Frieda Farn</b>, eure Pflanzenberaterin: ${intro}</p>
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

    <h3 class="eyebrow section-label">Eure Auswahl</h3>
    <div class="choice-sum">${choiceSummary()}</div>

    ${alts.length ? `<h3 class="eyebrow section-label">Ebenfalls passend</h3>
    <div class="alts">${alts.map((a, i) => `
      <button class="alt" data-alt="${i}">${thumb(a.p)}<div><b>${a.p.n}</b><span>${a.hits} von ${a.total} Wünschen · ca. ${a.p.w} Wo.</span></div></button>`).join('')}
    </div>` : ''}

    <div class="result-actions">
      <button class="btn" id="back">Auswahl ändern</button>
      <button class="btn primary" id="new-round">Neue Runde</button>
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

/* Testansicht: jede Pflanze direkt öffnen */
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
