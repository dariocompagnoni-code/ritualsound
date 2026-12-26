#!/usr/bin/env bash
# date.sh <foglio> <date già online> <file da scrivere> <evento>
# Scrive le date più recenti nel file e dice se il sito va rimesso online (pubblica=si/no).
# Se il foglio non risponde o non è leggibile restano le date già online, o quelle del repository.
set -u
letto=no
nuovo=$(mktemp); online=$(mktemp)
valido(){ head -n1 "$1" | tr -d '"\r' | grep -q '^data,ora,'; }
curl -sSL --retry 3 --max-time 30 -o "$online" "$2" 2>/dev/null; valido "$online" || : > "$online"
if curl -sSfL --retry 3 --max-time 30 -o "$nuovo" "$1" && valido "$nuovo"; then
  cp "$nuovo" "$3"; letto=si
else
  echo "::warning::Il foglio delle date non si legge: tengo le date precedenti" >&2
  if [ -s "$online" ]; then cp "$online" "$3"; fi
fi
if [ "$4" = schedule ] && { [ $letto = no ] || cmp -s "$online" "$3"; }; then echo pubblica=no; else echo pubblica=si; fi
