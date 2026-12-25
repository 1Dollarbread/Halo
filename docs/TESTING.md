# Testing

Two kinds: checks you run yourself, and the page the owner plays.

## Checks you run

First time: `cd tests/play && npm install`. It needs Chrome or Chromium (set `CHROME` to its path if it isn't found).

| Command | What it does |
|---|---|
| `python3 build.py --check` | Is the built game up to date with `source/`? |
| `node tests/gen.test.js` | The world generator, about a minute. Must end "All checks passed" |
| `tests/play/check.sh` | Builds, makes the test pages, lints the whole game as one file |
| `node tests/play/examples/plug-in.js` | A make-believe stage in every hook of `places.js` |
| `node tests/play/examples/fight-bot.js '[[1,0.8]]'` | A bot fights the dragon: `[uses powers and tanks, how well it dodges]`. Needs `playpage.py works` first |
| `node tests/play/examples/two-players.js` | Two browsers in the Hearthworks. Run `node peersrv.js` beside it first |

**The lint has 16 known errors** (`Response`, `DecompressionStream`, `sessionStorage`, and functions that are wrapped on
purpose). One more than that is yours. It catches the worst mistakes: names used twice, or never defined.

### Writing a check

```js
const t=await require('../start.js')({prog:{tale5:1,tale4:1,oda:5}});   // a level 14 Warden, in the north
await t.E(`P.x=NL.W.hesper.x;P.z=NL.W.hesper.z;0`);                    // runs inside the game: any name in the source works
await t.E(`ff(5)`);                                                    // five seconds of play, without drawing
await t.shot('home');                                                  // tests/play/shots/home.png
await t.fin();                                                         // prints any errors and closes
```

- You can't be hurt unless you set `window.__mortal=1`.
- The machine has no graphics card, so real frames are slow. Use `ff` for anything longer than a moment.
- **Look at your screenshots**, from the real camera as well as from a good angle.

### What to check for a stage

- The generator makes a puzzle that can be solved, for 20 or more seeds.
- A script finishes the puzzle, and a bot can win the fight: well played, comfortably; badly played, only just or not.
- Try a boss at levels 1, 14 and 32, with and without powers.
- Two players: both see the same puzzle and boss, either can move things, and winning counts for both.
- Fall inside, leave half way, come back, reload: nothing gets stuck.
- No page errors. An old world (`ru` 1) still loads.

You can't judge feel, difficulty for a person, or smoothness on a real computer. Say so, and ask.

## The page the owner plays

A private artifact: the whole game, plus a start list that jumps to each part of the stage. It has its own save and no
Firebase, so it can't touch a real save.

1. Copy `tests/play/stages/works.js` to `stages/<name>.js`. Change the title, the words and `J`, the list of jumps. Include:
   arriving, each part of the puzzle, straight into the fight, and afterwards.
2. `cd tests/play && python3 playpage.py <name>` writes `out/play-<name>/index.html`.
3. Run a check on `out/<name>.html` that every jump in the list works.
4. Publish that `index.html` as an artifact called "Hallowed Ward: <name> test". When it changes, **update the same
   artifact**, so the owner's link keeps working. Each Claude can only update pages from its own account.
5. Tell the owner: open it, pick a level, pick a jump; **Y** brings the list back. Then what to try, and 2 or 3 questions.

The page already offers levels 1, 7, 14, 22 and 32 with fair weapons for each, and a box for "I can't be hurt". Don't put
spoilers in the names of the jumps.
