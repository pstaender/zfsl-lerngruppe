# CLAUDE.md

## Projekt

Interaktive Präsentation zu einem Pflanzprojekt, das mit einer 5. Klasse durchgeführt wurde. Vorgestellt wird sie in einer Lerngruppe am ZfsL Köln (Seminar im Vorbereitungsdienst).

Bestandteile:

- `spiel.html` / `data.js` / `spiel.js` / `spiel.css`: Einstiegsspiel „Was wächst in eurem Klassenzimmer?“. Die Teilnehmenden wählen Bedingungen (Jahreszeit, Saatgut/Zwiebeln, Lebensdauer, Pflanzenart, Nutzen, Standort, Zeitraum) und bekommen passende Pflanzen vorgeschlagen. `data.js` enthält Fragen und Pflanzendaten, `spiel.js` die Logik. Pflanzenkatalog zum Testen über `spiel.html?katalog=1`. `spiel.css` dient zugleich als gemeinsames Grundlayout aller Seiten.
- `mindmaps.html` / `miroboards.js` / `mindmaps.js` / `mindmaps.css`: Mindmaps der Gruppen als eingebettete Miro-Boards. Erst eine Übersicht aller Boards (nicht bedienbare Vorschau), ein Tipp öffnet das Board bildschirmfüllend. Die Board-Links stehen in `miroboards.js` (`miroboards.json` ist nur die Vorlage, JSON lässt sich unter `file://` nicht laden).
- `praesentation.html` / `praesentation.js` / `praesentation.css`: Präsentation zur Idee und Durchführung des Projekts. Zeigt `präsentation.pdf` als bildschirmfüllende Folien mit automatischem Wechsel alle 5 s, Fortschrittsleiste und Pfeilen. Die PDF wird nicht direkt eingebettet, sondern per `node folien.mjs` (oder `bun folien.mjs`, vorher einmalig `npm install`/`bun install`) in Bilder (`folien/`, 3840 px breit) und die Liste `folien.js` umgewandelt. Das Skript rendert mit `pdfjs-dist` und `@napi-rs/canvas`, ohne PowerPoint oder andere externe Programme. Nach jeder Änderung an der PDF erneut ausführen. Die PDF selbst wie bisher aus dem Präsentationsprogramm exportieren.
- `fotos.html` / `fotos.js`: Fotos aus dem Projekt als Diashow, nutzt `praesentation.js` und `praesentation.css` mit (Bezeichnung über `<body data-label="Foto">`). Die Originale liegen in `photo-slideshow/`; `sh fotos.sh` verkleinert sie auf 2000 px, entfernt Metadaten und schreibt `fotos/` sowie `fotos.js` (benötigt ImageMagick). Nach jeder Änderung an den Fotos erneut ausführen.
- `spiel.md`: inhaltliche Vorlage für das Spiel (Fragen, Kriterien, Seminarablauf).
- `material.md`: Aufgabenverteilung im Team.
- Navigation: gemeinsame Leiste `.site-nav` „Spiel · Mindmaps · Präsentation · Fotos“ auf allen Seiten, fest oben rechts, die aktuelle Seite mit `aria-current="page"`. `nav.js` hängt sie in den jeweils geöffneten modalen `<dialog>` ein (sonst läge der Dialog darüber und die Navigation wäre inert); ein Element mit `data-nav-slot` im Dialog legt die Stelle fest.
- `images/`: Pflanzenillustrationen (KI-generiert), Dateiname = Slug des Pflanzennamens (`ä→ae`, `ö→oe`, `ü→ue`, `ß→ss`, Kleinschreibung), z. B. `moehre.jpg`.
- `vendor/minimaxcss/`: eingebundene Kopie von minimaxCSS. Diese Dateien nicht verändern.

Kein Build-Schritt, keine Abhängigkeiten außer minimaxCSS. Die Node-Pakete in `package.json` dienen nur dem Hilfsskript `folien.mjs` und werden von den Seiten nicht geladen.

## Offline-Betrieb (verbindlich)

Alle HTML-Dateien müssen **offline und per Doppelklick** funktionieren, also über `file://` ohne Webserver und ohne Internetverbindung (z. B. vom USB-Stick am Schulrechner).

- Keine CDNs und keine externen Schriften, Bilder, Skripte oder APIs. Alles liegt im Projektordner und wird über relative Pfade eingebunden.
- Kein `fetch()` und kein `XMLHttpRequest` auf lokale Dateien (unter `file://` blockiert). Daten wie `PLANTS` liegen als JS im Code, nicht als `.json`-Datei.
- **Keine ES-Module über `src`/`import`.** `<script type="module" src="…">` und `import … from './x.js'` werden unter `file://` vom Browser blockiert (CORS).
- Änderungen immer auch direkt über `file://` prüfen, nicht nur über einen lokalen Server.
- Einzige Ausnahme: Die Miro-Boards auf `mindmaps.html` brauchen Internet. Ohne Verbindung zeigt die Seite einen Hinweis, alle anderen Seiten müssen unabhängig davon funktionieren.

## Touchscreen und Vollbild (verbindlich)

Präsentiert wird auf einem Touch-Fernseher im Browser-Vollbildmodus. Alles muss **ohne Maus, ohne Tastatur und ohne Browserleiste** bedienbar sein.

- Keine Funktion nur über Hover, Rechtsklick, Doppelklick oder Tastenkürzel. Hover-Effekte sind nur Zusatz; Zustände über `:active`, `aria-pressed` usw. sichtbar machen.
- Große Touch-Ziele: mindestens 48 × 48 px, besser 56 px, mit genug Abstand dazwischen.
- Jede Ebene (Dialog, Großansicht) hat einen sichtbaren „Schließen“-Button. Escape ist nur Zusatz.
- Im Vollbild fehlen Zurück-Button und Adressleiste: Jede Seite braucht die gemeinsame Navigation, kein Inhalt darf nur über die Browserbedienung erreichbar sein.
- `touch-action: manipulation` für Buttons (kein Verzögern durch Doppeltipp-Zoom). Eingebettete Inhalte (iframes) in Übersichten nicht bedienbar machen, damit Wischen die Seite scrollt.
- Neue Tabs und Fenster (`target="_blank"`) vermeiden, sie sind im Vollbild schwer wieder zu schließen.
- Layout auf 16:9 im Querformat (1920 × 1080 und 3840 × 2160) prüfen, Text aus mehreren Metern lesbar.

## Datenschutz

Fotos, Mindmaps und Logbücher stammen von Schülerinnen und Schülern. Nur Material verwenden, für das Einwilligungen vorliegen. Gesichter, Namen und andere personenbezogene Angaben vor dem Einbinden unkenntlich machen. Bilder auf etwa 1600–2000 px (lange Seite) verkleinern.

## JavaScript

- Modernes JS, aber als klassische Skripte: `<script src="…" defer></script>`, mit `'use strict'` am Dateianfang.
- Modular aufteilen ohne `import`/`export`: mehrere Dateien in fester Reihenfolge per `defer` laden, zum Beispiel `data.js` (Pflanzendaten, `QUESTIONS`) vor `spiel.js` (Logik und Darstellung). Gemeinsam genutzte Werte als `const` auf oberster Ebene, interne Hilfen in Funktionen oder Blöcken kapseln, damit wenig im globalen Gültigkeitsbereich landet.
- Inline-`<script type="module">` ohne Importe funktioniert auch offline. Es eignet sich für kleine, seitenspezifische Skripte.
- Aktuelle Sprachmittel nutzen: `const`/`let`, Arrow Functions, Destructuring, Optional Chaining, `structuredClone`, `Array.prototype.at`, `Object.fromEntries`, `async`/`await`, Top-Level `await` wo sinnvoll.
- Native Browser-APIs statt Bibliotheken: `<dialog>`, `<details>`, `hidden`, `popover`, View Transitions, `IntersectionObserver` usw.
- Eventdelegation wie in `spiel.js` beibehalten, keine Inline-Handler (`onclick`) im HTML.
- Nutzertexte, die ins HTML eingesetzt werden, über `esc()` maskieren.
- Barrierefreiheit: passende Rollen und ARIA-Attribute (`aria-pressed`, `aria-selected`, `role="tab"`), vollständige Tastaturbedienung, `prefers-reduced-motion` beachten.

## CSS

- Grundlage ist **minimaxCSS** über `vendor/minimaxcss/minimax-starter.css`. Es setzt ohne Klassen gute Vorgaben für semantisches HTML (Typografie, Formulare, Tabellen). Zuerst schauen, was minimaxCSS schon mitbringt, und nur Projektspezifisches ergänzen.
- Schriften (Inter usw.) nur aus `vendor/minimaxcss/fonts/` laden. Unter `file://` prüfen, ob sie ankommen. Firefox kann lokale Schriftdateien blockieren, daher immer eine Systemschrift als Fallback angeben (`ui-sans-serif, system-ui, sans-serif`).
- Projektstile in eigenen Dateien (z. B. `spiel.css`). Farben und Abstände über die minimax-Variablen (`--accent-color`, `--accent-text-color`, `--active-color`, `--border-radius`, `--space` …) und die Projektvariablen in `:root` steuern.
- Gestaltung: Schwarz-Weiß, Farbe kommt nur aus den Pflanzenbildern. Nur Hellmodus: kein Dunkelmodus, `color-scheme: light` in `spiel.css` und `<meta name="color-scheme" content="light">` in allen HTML-Dateien (minimaxCSS schaltet sonst über das Meta-Tag dunkel).
- Aktuelles CSS: Custom Properties, natives Nesting, `:has()`, `:is()`/`:where()`, Container Queries, logische Eigenschaften (`margin-inline`, `padding-block`), `clamp()`, `color-mix()`, `@layer` wo sinnvoll, Grid/Flexbox mit `gap`.
- Die Präsentation wird per Beamer gezeigt: große, gut lesbare Schrift, hohe Kontraste, keine kleinen Bedienelemente.

## Sprache und Zielgruppe

Die Zielgruppe sind **Lehrkräfte der Sekundarstufe I** (Lehramtsanwärterinnen und -anwärter, Fachleitungen). Alle Texte auf Deutsch.

- Fachgerechte, professionelle Sprache aus Didaktik und Biologie: z. B. *Lernausgangslage*, *Kompetenzerwartungen*, *Differenzierung*, *Handlungsorientierung*, *Reflexion*, *Erarbeitungs- und Sicherungsphase*, *Keimung*, *Kulturdauer*, *Direktsaat*, *Vorziehen*.
- Biologisch korrekt formulieren und Vereinfachungen kennzeichnen (Beispiel im Code: „Botanisch eine Knolle, umgangssprachlich eine Blumenzwiebel.“). Hinweise zu Giftigkeit und Sicherheit nicht weglassen.
- Lernende als *Schülerinnen und Schüler* (SuS nur in knappen Übersichten) bezeichnen, geschlechtergerecht und ohne Sonderzeichen-Gendern.
- Im Spiel werden die Seminarteilnehmenden direkt mit „ihr“ angesprochen, weil sie sich in die Rolle der Klasse versetzen. In Präsentation und Erläuterungen sachlich formulieren.
- Typografie: deutsche Anführungszeichen „…“, Halbgeviertstrich für Bereiche (`2–4 Wochen`), echte Umlaute, geschütztes Leerzeichen zwischen Zahl und Einheit, wo es passt.
- Kurze, klare Sätze, keine Marketingsprache, keine Emojis in Fließtexten.
