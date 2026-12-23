#!/bin/bash
# 新しい版を GitHub に公開する。遊んでいる人の exe は自動で入れ替わり、ブラウザ版も同じ中身になる
# 使い方（Git Bash）: app/version.txt の番号を上げてから  bash app/release.sh "変わったこと"
set -euo pipefail
cd "$(dirname "$0")/.."
note=${1:?変わったことを書く}; ver=$(tr -d '\r\n ' < app/version.txt)
[[ $ver =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || { echo "番号の形が違う: $ver"; exit 1; }
last=$(gh release list --limit 1 --json tagName --jq '.[0].tagName // "v0.0.0"')
[ "v$ver" != "$last" ] && [ "$(printf '%s\n' "$last" "v$ver" | sort -V | tail -1)" = "v$ver" ] || { echo "app/version.txt を $last より大きくする"; exit 1; }
(cd 開発/src && python build.py ../../index.html)
node test.js
powershell.exe -NoProfile -ExecutionPolicy Bypass -File app/build.ps1
node 開発/src/credits.mjs | while IFS= read -r f; do git add -f -- "$f"; done
git add -A
git diff --cached --quiet || git commit -qm "v$ver: $note"
git push -q origin HEAD:main
t=$(mktemp -d)
# ブラウザ版。gh-pages には今の版だけを置く（毎回 4.5MB の履歴が積もらないように、1つのコミットで置き換える）
export GIT_INDEX_FILE="$t/index"
git add -f index.html LICENSE CREDITS.md
git update-index --add --cacheinfo "100644,$(git hash-object -w --stdin </dev/null),.nojekyll"
web=$(git commit-tree "$(git write-tree)" -m "ブラウザ版 $ver")
unset GIT_INDEX_FILE
git push -qf origin "$web:refs/heads/gh-pages"
cp 沼掘りクロニクル.exe "$t/numahori.exe"
echo "$ver $(sha256sum "$t/numahori.exe" | cut -d' ' -f1)" > "$t/version.txt"
gh release create "v$ver" "$t/numahori.exe" "$t/version.txt" --target "$(git rev-parse HEAD)" --title "沼掘りクロニクル $ver" --notes "$note"
rm -r "$t"
