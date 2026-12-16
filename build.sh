#!/bin/sh
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
THEMES="$HERE/src/opnsense/www/themes"
THEME="$THEMES/JimmyBones"
SASS=${SASS:-sass}
STYLES="$THEME/assets/stylesheets"

compile() {
  echo "@import \"palettes/$1\";" > "$STYLES/_jb-palette.scss"
  mkdir -p "$2"
  for f in main dashboard opnsense-bootgrid bootstrap-dialog; do
    $SASS --no-source-map --style=compressed --quiet "$STYLES/$f.scss" "$2/$f.css"
  done
  echo "variant '$1' -> $2"
}

if [ -n "$1" ]; then
  compile "$1" "${2:-$THEME/build/css}"
else
  compile light "$THEMES/JimmyBonesLight/build/css"
  mkdir -p "$THEMES/JimmyBonesLight/build/js"
  cp "$THEME/build/js/theme.js" "$THEMES/JimmyBonesLight/build/js/theme.js"
  compile ember "$THEME/build/css"
fi
