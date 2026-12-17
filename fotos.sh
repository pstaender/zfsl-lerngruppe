#!/bin/sh
# Erzeugt aus den Fotos in photo-slideshow/ verkleinerte Bilder (fotos/) und die Liste fotos.js.
# Nach jeder Änderung an den Fotos erneut ausführen: sh fotos.sh
# Verkleinert auf 2000 px (lange Seite), richtet nach EXIF aus und entfernt Metadaten (z. B. GPS).
# Benötigt ImageMagick (brew install imagemagick).
set -e
cd "$(dirname "$0")"
rm -rf fotos
mkdir fotos
for f in photo-slideshow/*; do
  case "$f" in
    *.jpg|*.jpeg|*.JPG|*.JPEG|*.png|*.PNG|*.heic|*.HEIC) ;;
    *) continue ;;
  esac
  name=$(basename "$f")
  magick "$f" -auto-orient -resize '2000x2000>' -strip -quality 85 "fotos/${name%.*}.jpg"
done
{
  echo "'use strict';"
  echo "// Automatisch erzeugt von fotos.sh, nicht von Hand bearbeiten."
  echo "const FOTOS = ["
  ls fotos/*.jpg | sort -V | sed "s/.*/  '&',/"
  echo "];"
} > fotos.js
echo "$(ls fotos/*.jpg | wc -l | tr -d ' ') Fotos erzeugt."
