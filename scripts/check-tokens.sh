#!/usr/bin/env sh
# Falla si aparece un color suelto (hex o paleta de Tailwind) fuera de los tokens de
# src/styles/. Los colores van siempre por tokens: bg-primary, text-muted-foreground, etc.
set -eu

palette='(bg|text|border|ring|fill|stroke|from|via|to|outline|decoration|shadow|accent|caret|divide|placeholder)-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|black|white)\b'
hex='#[0-9a-fA-F]{3,8}\b'

if grep -rnE "$palette|$hex" "${1:-src}" --exclude-dir=styles; then
  echo 'Colores sueltos: usá los tokens de src/styles/starwind.css.' >&2
  exit 1
fi
