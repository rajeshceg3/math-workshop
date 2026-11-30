#!/bin/bash
# usage: build.sh appdir "Title" "desc" "scene aria"
set -e
A=/tmp/bk/$1/out; mkdir -p $A; find $A -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
for f in index.html 404.html styles.css main.js journey.js robots.txt; do cp /tmp/bk/shell/$f $A/$f; done
cp /tmp/bk/$1/learning.js /tmp/bk/$1/scene.js $A/
[ -f /tmp/bk/$1/extra.css ] && cat /tmp/bk/$1/extra.css >> $A/styles.css
sed -i "s|@@TITLE@@|$2|g;s|@@DESC@@|$3|g;s|@@SCENE@@|$4|g" $A/index.html $A/404.html
