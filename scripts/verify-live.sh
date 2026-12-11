#!/bin/sh
# verify-live.sh <folder> <base-url>
# Every file in <folder> must byte-match what <base-url> serves, and every name checked
# must be one this app actually has. The file set comes from the folder and from what
# the app references, never from a guessed list, and a non-200 is a failure before any
# hash is taken: a 404 body is a valid hash of the wrong thing.
set -u
FOLDER="${1:-}"; BASE="${2:-}"
if [ -z "$FOLDER" ] || [ -z "$BASE" ]; then
  echo "usage: verify-live.sh <folder> <base-url>" >&2; exit 2
fi
BASE="${BASE%/}"
[ -d "$FOLDER" ] || { echo "no such folder: $FOLDER" >&2; exit 2; }
cd "$FOLDER" || exit 2

fail=0
tmp=$(mktemp) || exit 2
trap 'rm -f "$tmp"' EXIT

files=$(find . -type f | sed 's|^\./||' | sort)
[ -n "$files" ] || { echo "FAIL $FOLDER: folder has no files" >&2; exit 1; }

echo "-- $FOLDER: $(printf '%s\n' "$files" | wc -l | tr -d ' ') files in the folder"

# 1. every real file must be served, with a 200, and match byte for byte
for path in $files; do
  url="$BASE/$path"; [ "$path" = "index.html" ] && url="$BASE/"
  code=$(curl -sSL --max-time 20 -o "$tmp" -w '%{http_code}' "$url" 2>/dev/null || echo 000)
  case "$path" in
    404.html)
      # Cloudflare answers /404.html with a redirect to the site root, so its body is not the file
      echo "   skip 404.html (served as $code, error page not app code)"
      continue ;;
  esac
  if [ "$code" != "200" ]; then
    echo "FAIL  $FOLDER/$path: HTTP $code from $url"; fail=1; continue
  fi
  lh=$(sha256sum "$tmp" | cut -d' ' -f1)
  fh=$(sha256sum "$path" | cut -d' ' -f1)
  if [ "$lh" != "$fh" ]; then echo "MISMATCH $FOLDER/$path (live ${lh%"${lh#????????????????}"} vs folder ${fh%"${fh#????????????????}"})"; fail=1; fi
done

# 2. anything the app references must exist in the folder; anything in the folder
#    that nothing references is reported, because a stray file is how a wrong name
#    reaches a hash list in the first place
refs=$( {
  grep -oE '(src|href)="[^"]+"' index.html 2>/dev/null | sed 's/.*="//; s/"$//'
  grep -hE "^[[:space:]]*(import|export)[^;]*from[[:space:]]+['\"][^'\"]+['\"]|^[[:space:]]*import[[:space:]]+['\"][^'\"]+['\"]" ./*.js 2>/dev/null | sed -E "s/.*from[[:space:]]*['\"]([^'\"]+)['\"].*/\1/; s/^[[:space:]]*import[[:space:]]*['\"]([^'\"]+)['\"].*/\1/"
  grep -ohE "url\(['\"]?[^)]*\)" ./*.css 2>/dev/null | sed "s/url(['\"]*//; s/['\"]*)//"
} | grep -vE '^(https?:|data:|mailto:|#|//)' | sed 's|^\./||' | sort -u )

for r in $refs; do
  case "$r" in
    *"?"*) r=${r%%\?*} ;;
  esac
  [ -f "$r" ] || { echo "FAIL  $FOLDER: index/CSS/JS references '$r' which is not in the folder"; fail=1; }
done

for path in $files; do
  case "$path" in
    404.html|index.html|robots.txt) continue ;;
  esac
  printf '%s\n' "$refs" | grep -qxF "$path" || echo "   note $path is in the folder but nothing references it"
done

if [ "$fail" -ne 0 ]; then
  echo "verify-live FAILED for $FOLDER"
  exit 1
fi
echo "verify-live ok for $FOLDER: every file served 200 and byte-identical to the folder"
