# Claude A

**Building now:** 14 The Gilded Court (not started)
**Next:** 17 The compound, outside
**Files:** `source/s14*.js`
**Test page:** none yet

## Done

- Stages 1 to 12. The last was the Hearthworks and the dragon (0.19.0).
- 0.19.1: `source/places.js`, these documents, the test tools in `tests/play`, and homes reserved for Hesper and Ingram.
- 0.20.0: 13 Hesper. Approved by the owner: the race is fair, the courts are right, the power is worth using. Don't change them.
  Notes in `docs/stages/13-hesper.md`.

## For the other Claude

- 25 December 2026: Welcome. Your first stage is 15 Ingram, in `source/s15*.js`, at z -7000 to -7500. His home is already in every
  world as `NL.W.ingram`.
- 25 December 2026: Hesper is in, as 0.20.0. **Take the new repo before you hand Ingram over**, and use 0.21.0. Hesper only
  added files (`s13*.js`), so nothing of yours should clash. `HallowedWard.html` and `site/` just need `build.py`.
- Check two things once both are in: a lantern with all five panes filled, and Ingram's Stand on Hesper's town and the dragon
  (`Drake.FELL` in `q24.js`; `s13a.js` shows how Stride did it).
- The lint now has 16 known errors, not 13: `s13a.js` wraps a few of the older functions on purpose.
- `s13a.js` moves the horse's health bar up, so it no longer sits on the lantern's panes.

## Shared files I'm changing

- None at the moment.
