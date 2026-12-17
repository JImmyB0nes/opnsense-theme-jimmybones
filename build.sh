#!/bin/sh
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
THEMES="$HERE/src/opnsense/www/themes"
THEME="$THEMES/JimmyBones"
SASS=${SASS:-sass}
STYLES="$THEME/assets/stylesheets"

accentize() {
  ac=$1; ac2=$3; acs=$4; ach=$5
  acr=$(printf '%d,%d,%d' 0x$(echo $ac | cut -c2-3) 0x$(echo $ac | cut -c4-5) 0x$(echo $ac | cut -c6-7))
  acre=$(echo "$acr" | sed 's/,/\\s*,\\s*/g')
  for f in "$2"/*.css; do
    perl -pi -e "
      s/\\brgba\\(\\s*255,\\s*106,\\s*51\\s*,/rgba(var(--jb-ac-rgb,255,106,51),/g;
      s/\\brgba\\(\\s*$acre\\s*,/rgba(var(--jb-ac-rgb,$acr),/g;
      s/\\brgba\\(\\s*255,\\s*184,\\s*0\\s*,/rgba(var(--jb-ac2-rgb,255,184,0),/g;
      s/$ac\\b/var(--jb-ac,$ac)/gi;
      s/$ac2\\b/var(--jb-ac2,$ac2)/gi;
      s/$acs\\b/var(--jb-ac-s,$acs)/gi;
      s/$ach\\b/var(--jb-ac-h,$ach)/gi;
    " "$f"
  done
}

compile() {
  echo "@import \"palettes/$1\";" > "$STYLES/_jb-palette.scss"
  mkdir -p "$2"
  for f in main dashboard opnsense-bootgrid bootstrap-dialog; do
    $SASS --no-source-map --style=compressed --quiet "$STYLES/$f.scss" "$2/$f.css"
  done
  case "$1" in
    light) accentize '#f0571d' "$2" '#f5a300' '#c63a00' '#ff7a45' ;;
    *) accentize '#ff6a33' "$2" '#ffb800' '#c63a00' '#ff8a5c' ;;
  esac
  echo "variant '$1' -> $2"
}

if [ -n "$1" ]; then
  compile "$1" "${2:-$THEME/build/css}"
else
  compile light "$THEMES/JimmyBonesLight/build/css"
  compile ember "$THEME/build/css"
  bid=$(cat "$THEMES/JimmyBonesLight/build/css/"*.css "$THEME/build/css/"*.css | cksum | cut -d' ' -f1)
  sed -i.bak "s/var BUILD_ID = '[^']*';/var BUILD_ID = '$bid';/" "$THEME/build/js/theme.js" && rm -f "$THEME/build/js/theme.js.bak"
  mkdir -p "$THEMES/JimmyBonesLight/build/js"
  cp "$THEME/build/js/theme.js" "$THEMES/JimmyBonesLight/build/js/theme.js"
  echo "build id $bid"
fi
