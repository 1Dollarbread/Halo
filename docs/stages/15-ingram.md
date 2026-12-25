# 15 Ingram, round 1 (0.21.0)

- `s15a.js` Ingram, his ship, his lines, Ingram's Stand. `s15b.js` the long ice (`Ice`): four stretches of lamps, at x -6500
  to -5900, z -7000 to -7500 inside his slot. `s15c.js` his memory (`Night.ING`, 20 shots).
- Progress: `ingram` 1 met, 2 seen the memory (onto the ice), 3 the forty lit, 5 letters read and the power given (4 is
  only a step: take the letters back). `ingram-r0` to `-r2` the first three stretches.
- The ice: a winding path in the wind, then grids of floes whose bridges break once crossed (the forty is a seeded
  Hamiltonian walk, `Ice.ham`), drifts you dig or go round, and gusts every ~10 s. Cover is the Stand, a raised shield facing
  the wind, a wall upwind, or (partly) your back to it. A raised shield wears 1 point per 1.6 s of gust (`Ice.frost`).
  Ingram gives a kite shield on the way in, or at the shore brazier, to anyone without one (`Ice.arm`).
- The forty keeps a checkpoint every 10 lamps (`Ice.cp`, `Ice.back`); solo only. In co-op the walk only resets when nobody
  still has a flame.
- Messages, key `ingram`: `st` a Stand planted, `rk` one of yours was rocked by it, `v/l/b/d/ask` the ice state.
- Ingram's Stand (`Stand`): 8 s, 22 s cooldown, 9 m reach. You and friends inside can't flinch or drop below 1 health, blows
  land at 55%, the attacker rocks back; a boss is staggered once per Stand. `Drake.FELL.stand` is the dragon's.
- `updateNPCs` is wrapped (lint error 17), the same way Nan's stage does it.
- Not built yet (round 2): Fortywatch's fight, and a special reaction to the Stand from bosses other than the dragon.
- Checks I used live in my own copy (`tests/play/mine/`); the page is `tests/play/stages/ingram.js`.
