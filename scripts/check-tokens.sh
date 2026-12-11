#!/usr/bin/env sh
# Falla si aparece un color suelto (hex o paleta de Tailwind) fuera de los tokens de
# src/styles/. Los colores van siempre por tokens: bg-primary, text-muted-foreground, etc.
set -u

palette='(bg|text|border|ring|fill|stroke|from|via|to|outline|decoration|shadow|accent|caret|divide|placeholder)-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|black|white)\b'
hex='#[0-9a-fA-F]{3,8}\b'

# -o deja cada coincidencia aparte; las anclas (href="#add") no son colores y se descartan.
matches=$(grep -rnoE "$palette|(href=\")?$hex" "${1:-src}" --exclude-dir=styles)
status=$?
if [ "$status" -gt 1 ]; then
  echo 'No se pudo revisar los colores (error de grep).' >&2
  exit 2
fi

colors=$(printf '%s\n' "$matches" | grep -v ':href="#' | grep -v '^$')
if [ -n "$colors" ]; then
  printf '%s\n' "$colors"
  echo 'Colores sueltos: usá los tokens de src/styles/starwind.css.' >&2
  exit 1
fi
