#!/data/data/com.termux/files/usr/bin/bash
cd ~/doruk-site || exit 1
{
  echo "=== BRIEF ==="; cat BRIEF.md
  echo; echo "=== CONTENT ==="; cat content.md
  echo; echo "=== IMAGE FILES ==="; ls assets/*/ 2>/dev/null
  for f in index.html reference/*.html css/*.css js/*.js; do
    [ -f "$f" ] && { echo; echo "=== FILE: $f ==="; cat "$f"; }
  done
} > context.txt
command -v termux-clipboard-set >/dev/null && termux-clipboard-set < context.txt
wc -c context.txt
