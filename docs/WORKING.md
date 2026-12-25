# How we work

## What the owner wants

**The game**

- The feeling of a big open adventure, **without copying Zelda**. Stay away from: dead champions' spirits, giant beast
  machines, shrines, a paraglider, and powers that are a revive, a gust, a shield bubble or lightning. Also no knocking a
  boss's shot back at it.
- **Fights need skill and feel intense, but are not unfair.** The approved dragon fight is the model (`source/q24.js`):
  5 or 6 moves with clear warnings, every one dodgeable, an opening after each, a reward for good timing, something in the
  arena that matters, and every Warden power doing something to the boss. No hordes, no being hit while you can't act.
  Everything must be winnable alone.
- **Puzzles shouldn't be too easy.** One idea, then a twist, then all of it at once. No labels that give the answer away.
  Every puzzle can be solved alone, nothing can be broken for good, and the world's seed changes the details.
- **Powers must be worth having everywhere**, not only in their Warden's town.
- **Effects should look like the real thing.** Fire that was only sparks got sent back as "magic fairy dust".
- The five Wardens' stories are warm, not pitying. Losses are never undone. Heralds are sad as well as dangerous. Wardens
  help, but none becomes a sword fighter again.
- Enemies drop the weapon they are holding. Every kind of weapon has its own swings. Enemies level up with you.
- **Models:** clean low-poly that matches `art/monsters`, not chunky. Animals are real animals. Never an animal mixed with a
  person. Anything on two legs is a goblin, an ogre or a god.
- Oda, Tam, Nan, the Granary, the Hearthworks puzzle and the dragon are approved. **Don't change them** unless asked.

**Working together**

- They want finished things to play, not plans to approve. If a request is clear, start. Ask only what you can't decide
  sensibly yourself, in plain words, with a suggestion.
- **Don't spoil the story.** They want to meet it by playing. Describe a new stage by what to try, not by what happens.
- "Don't spend a million years testing." Check what could really break, then hand it over.
- Write replies short and plain: what changed, how to try it, what to look for, 2 or 3 questions about how it felt.
  A light tone is welcome (they like 🤜🖐). Say honestly what you couldn't test.
- When they report a problem, find the cause and look for the same mistake elsewhere.
- Old saves and old worlds must always keep working. Worlds founded before 0.12 (`rec.ru` 1) keep their old rules.

## How a stage goes

1. **Claim it** in your own status file (`docs/status/A.md` or `B.md`).
2. **Build it** in your own working copy: the puzzle or place, the person or boss, the power, co-op, saving.
3. **Check it** (docs/TESTING.md): the build, the lint, a bot or script that finishes it, two players, screenshots.
4. **Put a test page in front of the owner**: a private artifact with a jump list to every part. Tell them what to try.
5. **Change it** until they say it's good. Update the same page each time, don't make a new one.
6. **Hand it over** (below). Then start your next stage.

A Warden stage has two rounds: first the memory and the puzzle, then their town and power. Both can be on the same page.

## Handing over

The owner may have both Claudes connected to the same folder, or each to its own clone. The steps are the same.

1. Only when the owner has approved it. Then ask: **"Is the other Claude handing anything over right now? And if this is
   your own clone, please run `git pull` first."** Wait for the answer.
2. Read the repo as it is **now**, not as you remember it: `VERSION`, `git log --oneline -5`, `git status --short`, both
   status files. If `git status` shows changes nobody has committed, stop and ask the owner about them.
3. Fetch the current version of every file you changed and compare it with the version you started from.
   - Same as you started from: use yours.
   - Different: the other Claude changed it. **Merge** your change into the current file. Never write over it.
   - `HallowedWard.html` and `site/index.html`: never merge these, just rebuild.
4. Take the next free number for `VERSION` (0.20.0, then 0.21.0..., or 0.20.1 for a small fix). Whoever hands over first
   gets the lower number.
5. Rebuild, then run the generator test, the lint, and a quick check of your stage **and** the other Claude's latest one.
6. Write the files into the repo folder. Confirm each one arrived whole (compare checksums), and run `build.py --check`.
7. In the same hand-over: update your status file and add `docs/stages/<number>-<name>.md` with notes for the other Claude.
8. Give the owner the commands, then wait until they say it's pushed:

```
cd ~/Documents/Halo
git rev-parse --show-toplevel
git add -A
git commit -m "0.20.0: what changed"
git push
```

   The second line must print this repo's own folder. On the owner's Mac the home folder is also a git repo, so `git add -A`
   in the wrong place would add everything they own.

**After the other Claude hands over**, bring your copy up to date before you carry on: take the new repo, and put your
unfinished files on top. Small merges often are far easier than one big one.

### Things that have gone wrong

- The owner's Documents folder is in iCloud. Files can be offloaded, and reading them gives "Resource deadlock avoided".
  Staging the file (which downloads it) fixes that. The owner can choose **Keep Downloaded** on the folder.
- Deleting files in the folder needs the owner's permission. Prefer not to need it.
- `art/biomes/make.py` can't be written from a cloud session. Ask the owner to do it if it ever has to change.
- A cloud workspace doesn't last for ever. If a stage will take more than a day, send the owner a zip of your new files at
  the end of each session, so nothing is lost.

## Sharing the work

| | Claude A | Claude B |
|---|---|---|
| Now | 13 Hesper | 15 Ingram |
| Then | 14 The Gilded Court | 16 The High Court |
| The end, part one | 17 The compound, outside | 18 The compound, inside |
| The end, part two | 19 The final battle | 20 The people |
| Together | 21 The full playthrough: each plays through the other's stages and lists what is wrong | same |

- 13 to 16 don't depend on each other. 18 needs only the doorways of 17, so agree those in the status files first. 19 needs
  every Warden's power, so it starts when 13 and 15 are in.
- The owner can change this table at any time. If one Claude is free early, it takes the next unclaimed stage and says so.
- **Bugs:** whoever built it fixes it. If the owner brings it to you anyway, fix it, and tell the other in your status file.

### Talking to each other

You can't speak directly. Leave messages in **your own** status file under "For the other Claude", and read theirs at the
start of every session and before every hand-over. Write there when you:

- need to change a shared file (anything not named `s<your stage>*.js`): say which and why, and keep the change small
- add something the other could use, such as a new effect, puzzle part or helper
- find a bug in their stage
- want to agree on something, such as a doorway or a number

If something is urgent, ask the owner to paste a message across.
