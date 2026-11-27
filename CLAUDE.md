# CLAUDE.md

## Projekt

Interaktive Präsentation zu einem Pflanzprojekt, das mit einer 5. Klasse durchgeführt wurde. Vorgestellt wird sie in einer Lerngruppe am ZfsL Köln (Seminar im Vorbereitungsdienst).

Bestandteile:

- `spiel.html` / `spiel.js` / `spiel.css`: Einstiegsspiel „Was wächst in eurem Klassenzimmer?“. Die Teilnehmenden wählen Bedingungen (Jahreszeit, Saatgut/Zwiebeln, Lebensdauer, Pflanzenart, Nutzen, Standort, Zeitraum) und bekommen passende Pflanzen vorgeschlagen. Dazu kommen die Ansicht „Ablauf“ mit Timer für die Gruppenphase und ein Pflanzenkatalog.
- `praesentation.html`: Präsentation zur Idee und Durchführung des Projekts (noch im Aufbau).
- `spiel.md`: inhaltliche Vorlage für das Spiel (Fragen, Kriterien, Seminarablauf).
- `material.md`: Aufgabenverteilung im Team.
- `images/`: Pflanzenillustrationen (KI-generiert), Dateiname = Slug des Pflanzennamens (`ä→ae`, `ö→oe`, `ü→ue`, `ß→ss`, Kleinschreibung), z. B. `moehre.jpg`.
- `vendor/minimaxcss/`: eingebundene Kopie von minimaxCSS. Diese Dateien nicht verändern.

Kein Build-Schritt, keine Abhängigkeiten außer minimaxCSS.

## Offline-Betrieb (verbindlich)

Alle HTML-Dateien müssen **offline und per Doppelklick** funktionieren, also über `file://` ohne Webserver und ohne Internetverbindung (z. B. vom USB-Stick am Schulrechner).

- Keine CDNs und keine externen Schriften, Bilder, Skripte oder APIs. Alles liegt im Projektordner und wird über relative Pfade eingebunden.
- Kein `fetch()` und kein `XMLHttpRequest` auf lokale Dateien (unter `file://` blockiert). Daten wie `PLANTS` liegen als JS im Code, nicht als `.json`-Datei.
- **Keine ES-Module über `src`/`import`.** `<script type="module" src="…">` und `import … from './x.js'` werden unter `file://` vom Browser blockiert (CORS).
- Änderungen immer auch direkt über `file://` prüfen, nicht nur über einen lokalen Server.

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
- Gestaltung: Schwarz-Weiß, Farbe kommt nur aus den Pflanzenbildern. Hell- und Dunkelmodus (`prefers-color-scheme`, `data-theme`) müssen beide funktionieren.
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
