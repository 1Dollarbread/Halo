#!/bin/sh
# build the game, make the test pages, and lint the whole game as one file. First time: npm install (in this folder)
cd "$(dirname "$0")" && mkdir -p out shots && python3 ../../build.py && python3 pages.py && npx eslint --no-warn-ignored out/game.mjs | grep -E " error |problems"
