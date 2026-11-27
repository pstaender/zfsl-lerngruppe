'use strict';

// Daten für das Einstiegsspiel: Fragen, Beschriftungen und Pflanzen.
// Klassisches Skript (kein ES-Modul), damit die Seite auch offline über file:// läuft.
// Wird vor spiel.js geladen; die Konstanten stehen dort im gemeinsamen Gültigkeitsbereich zur Verfügung.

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
