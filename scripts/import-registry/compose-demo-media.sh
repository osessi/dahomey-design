#!/bin/bash
# The demo pictures imported previews show instead of stock photos: Dahomey renders
# (3D objects and bots) on dark surfaces, 1200x800 WebP, in public/demo-media/.
#   scripts/import-registry/compose-demo-media.sh apps/www/public
cd "$1" || exit 1
BG=("#1d1f18" "#25271f" "#151610")
i=0
for f in 3d/*@2x.png bots3d/*.png; do
  n=$(basename "$f" .png); n=${n%@2x}
  [[ $f == bots3d* ]] && n="bot-$n"
  bg=${BG[$((i % 3))]}
  magick -size 1200x800 "xc:$bg" \( "$f" -trim -resize 560x560 \) -gravity center -composite -quality 78 "demo-media/render-$n.webp" &
  i=$((i+1))
done
wait
