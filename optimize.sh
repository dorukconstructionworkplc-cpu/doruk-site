#!/data/data/com.termux/files/usr/bin/bash
cd ~/doruk-site || exit 1
mogrify -auto-orient -resize '1600x>' -quality 80 assets/*/*.jpg assets/*/*.jpeg 2>/dev/null
echo done
