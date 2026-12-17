#!/bin/sh
# Erzeugt aus präsentation.pdf die Folienbilder (folien/) und die Liste folien.js.
# Nach jeder Änderung an der PDF erneut ausführen: sh folien.sh
# Benötigt pdftoppm (poppler, z. B. brew install poppler).
set -e
cd "$(dirname "$0")"
rm -rf folien
mkdir folien
pdftoppm -jpeg -jpegopt quality=88 -scale-to-x 3840 -scale-to-y -1 präsentation.pdf folien/folie
{
  echo "'use strict';"
  echo "// Automatisch erzeugt von folien.sh, nicht von Hand bearbeiten."
  echo "const FOLIEN = ["
  ls folien/*.jpg | sort -V | sed "s/.*/  '&',/"
  echo "];"
} > folien.js
echo "$(ls folien/*.jpg | wc -l | tr -d ' ') Folien erzeugt."
