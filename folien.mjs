#!/usr/bin/env node
// Erzeugt aus präsentation.pdf die Folienbilder (folien/) und die Liste folien.js.
// Nach jeder Änderung an der PDF erneut ausführen:
//   node folien.mjs   oder   bun folien.mjs   (einmalig vorher: npm install bzw. bun install)
// Die PDF aus dem Präsentationsprogramm exportieren und als präsentation.pdf ablegen.
// Rendert mit pdfjs-dist und @napi-rs/canvas, ohne externe Programme.

import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createCanvas } from '@napi-rs/canvas';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';

const ROOT = dirname(fileURLToPath(import.meta.url));
const PDF = join(ROOT, 'praesentation02.pdf');
const OUT = join(ROOT, 'folien');
const LIST = join(ROOT, 'folien.js');
const BREITE = 3840; // Zielbreite in px (4K)
const QUALITAET = 88; // JPEG-Qualität

// Schrift- und CMap-Daten von pdfjs, falls die PDF Schriften nicht einbettet
const pdfjsDir = dirname(createRequire(import.meta.url).resolve('pdfjs-dist/package.json'));
const datenUrl = (ordner) => pathToFileURL(join(pdfjsDir, ordner) + '/').href;

const pdf = await getDocument({
  data: new Uint8Array(readFileSync(PDF)),
  standardFontDataUrl: datenUrl('standard_fonts'),
  cMapUrl: datenUrl('cmaps'),
  cMapPacked: true,
  verbosity: 0,
}).promise;

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT);

const dateien = [];
for (let nr = 1; nr <= pdf.numPages; nr++) {
  const page = await pdf.getPage(nr);
  const scale = BREITE / page.getViewport({ scale: 1 }).width;
  const viewport = page.getViewport({ scale });

  const canvas = createCanvas(Math.round(viewport.width), Math.round(viewport.height));
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff'; // JPEG kennt keine Transparenz
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  await page.render({ canvas, canvasContext: ctx, viewport }).promise;

  const datei = `folien/folie-${nr}.jpg`;
  writeFileSync(join(ROOT, datei), await canvas.encode('jpeg', QUALITAET));
  dateien.push(datei);
  page.cleanup();
  console.log(`Folie ${nr}/${pdf.numPages}`);
}
await pdf.destroy();

writeFileSync(
  LIST,
  [
    "'use strict';",
    '// Automatisch erzeugt von folien.mjs, nicht von Hand bearbeiten.',
    'const FOLIEN = [',
    ...dateien.map((f) => `  '${f}',`),
    '];',
    '',
  ].join('\n'),
);
console.log(`${dateien.length} Folien erzeugt.`);
