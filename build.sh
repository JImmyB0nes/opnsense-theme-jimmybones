#!/bin/sh
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
THEMES="$HERE/src/opnsense/www/themes"
THEME="$THEMES/JimmyBones"
SASS=${SASS:-sass}
STYLES="$THEME/assets/stylesheets"
PALETTE_FILE="$STYLES/_jb-palette.scss"

sass_ver=$("$SASS" --version 2>/dev/null | head -n 1 | awk '{print $1}')
case "$sass_ver" in
  1.*) ;;
  "")
    echo "Error: Dart Sass 1.x not found (SASS=$SASS). Install with: npm i -g sass@^1.90.0" >&2
    exit 1
    ;;
  *)
    echo "Error: Dart Sass 1.x (<2) is required, found '$sass_ver'. Install with: npm i -g sass@^1.90.0" >&2
    exit 1
    ;;
esac

ORIG_PALETTE=$(cat "$PALETTE_FILE")
TMP_FILES=""

cleanup() {
  if [ -n "$ORIG_PALETTE" ]; then
    printf '%s\n' "$ORIG_PALETTE" > "$PALETTE_FILE"
  fi
  for tf in $TMP_FILES; do
    rm -f "$tf"
  done
}
trap cleanup EXIT INT TERM

accentize() {
  ac=$1; target=$2; ac2=$3; acs=$4; ach=$5
  r_hex=$(printf '%s' "$ac" | cut -c2-3)
  g_hex=$(printf '%s' "$ac" | cut -c4-5)
  b_hex=$(printf '%s' "$ac" | cut -c6-7)
  acr=$(printf '%d,%d,%d' "0x$r_hex" "0x$g_hex" "0x$b_hex")
  acre=$(printf '%s' "$acr" | sed 's/,/\\s*,\\s*/g')
  perl -pi -e "
    s/\\brgba\\(\\s*255,\\s*106,\\s*51\\s*,/rgba(var(--jb-ac-rgb,255,106,51),/g;
    s/\\brgba\\(\\s*$acre\\s*,/rgba(var(--jb-ac-rgb,$acr),/g;
    s/\\brgba\\(\\s*255,\\s*184,\\s*0\\s*,/rgba(var(--jb-ac2-rgb,255,184,0),/g;
    s/$ac\\b/var(--jb-ac,$ac)/gi;
    s/$ac2\\b/var(--jb-ac2,$ac2)/gi;
    s/$acs\\b/var(--jb-ac-s,$acs)/gi;
    s/$ach\\b/var(--jb-ac-h,$ach)/gi;
  " "$target"
}

compile() {
  variant=$1
  outdir=$2
  printf '@import "palettes/%s";\n' "$variant" > "$PALETTE_FILE"
  mkdir -p "$outdir"
  for f in main dashboard opnsense-bootgrid bootstrap-dialog; do
    tmp="$outdir/.$f.css.tmp.$$"
    TMP_FILES="$TMP_FILES $tmp"
    "$SASS" --no-source-map --style=compressed --quiet "$STYLES/$f.scss" "$tmp"
    case "$variant" in
      light)  accentize '#f0571d' "$tmp" '#f5a300' '#c63a00' '#ff7a45' ;;
      carbon) accentize '#ff6a33' "$tmp" '#ff8a5c' '#c63a00' '#ff8a5c' ;;
      *)      accentize '#ff6a33' "$tmp" '#ffb800' '#c63a00' '#ff8a5c' ;;
    esac
    mv "$tmp" "$outdir/$f.css"
  done
  echo "variant '$variant' -> $outdir"
}

update_build_id() {
  css_list=""
  for f in "$THEMES/JimmyBonesLight/build/css/"*.css "$THEME/build/css/"*.css "$THEME/build/css/glass/"*.css "$THEME/build/css/carbon/"*.css; do
    if [ -f "$f" ]; then
      css_list="$css_list $f"
    fi
  done
  bid=$(echo "$css_list" | xargs cat | cksum | cut -d' ' -f1)
  sed -i.bak "s/var BUILD_ID = '[^']*';/var BUILD_ID = '$bid';/" "$THEME/build/js/theme.js" && rm -f "$THEME/build/js/theme.js.bak"
  mkdir -p "$THEMES/JimmyBonesLight/build/js"
  cp "$THEME/build/js/theme.js" "$THEMES/JimmyBonesLight/build/js/theme.js"
  echo "build id $bid"
  wdir="$(dirname "$THEMES")/js/widgets"
  if [ -f "$wdir/jb-widgets.css" ]; then
    wid=$(cksum < "$wdir/jb-widgets.css" | cut -d' ' -f1)
    for f in "$wdir"/Jb*.js "$wdir"/jb-base.js; do
      sed -i.bak "s/jb-widgets\.css?v=[0-9a-z]*/jb-widgets.css?v=$wid/" "$f" && rm -f "$f.bak"
    done
    for m in prefs world base; do
      mid=$(cksum < "$wdir/jb-$m.js" | cut -d' ' -f1)
      for f in "$wdir"/Jb*.js "$wdir"/jb-base.js "$wdir"/jb-device.js "$wdir"/jb-report.js; do
        sed -i.bak "s/'\.\/jb-$m\.js[^']*'/'.\/jb-$m.js?v=$mid'/" "$f" && rm -f "$f.bak"
      done
    done
    echo "widgets css $wid"
  fi
}

if [ -n "$1" ]; then
  if [ -n "$2" ]; then
    outdir="$2"
  else
    case "$1" in
      ember)  outdir="$THEME/build/css" ;;
      glass)  outdir="$THEME/build/css/glass" ;;
      carbon) outdir="$THEME/build/css/carbon" ;;
      light)  outdir="$THEMES/JimmyBonesLight/build/css" ;;
      *)
        echo "Error: unknown variant '$1' (expected ember, glass, carbon or light)" >&2
        exit 1
        ;;
    esac
  fi
  compile "$1" "$outdir"
  update_build_id
else
  compile light "$THEMES/JimmyBonesLight/build/css"
  compile glass "$THEME/build/css/glass"
  compile carbon "$THEME/build/css/carbon"
  compile ember "$THEME/build/css"
  update_build_id
fi
