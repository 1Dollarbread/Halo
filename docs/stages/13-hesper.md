# 13 Hesper (0.20.0)

- `s13a.js` her yard, her story, Hesper's Stride. `s13b.js` the canyon's rules (course, light, race). `s13c.js` what it is
  built of. `s13d.js` her memory (`Night.HES`). `s13e.js` Redrace (`Rings`).
- Progress: `hesper` 1 met, 2 raced once, 3 beat her, 4 told, 5 power, 6 promised (a different order from the others: you
  hear her story after you win). `hesper-r0` to `-r2` the sun gates. Town: `<lib id>-d<n>` keepers, `-c<n>` lamps, `-h` heart.
- Messages, all with key `hesper`: `st` a Stride near you, `th` one of yours was gone through, `ri` a ring rolls, `ask`,
  `v/s/h` the mirrors and the sun, `go` a race starts, `sun` the time of day.
- To reuse: `Canyon.trace` (light through mirrors, glass and hoops, any grid), `Rings.send(x,z,reach,speed,damage)` (a ring of
  plague anybody can roll or Stride through; G.P.T. himself will want it), `Night.ride` (her on horseback in a memory).
- A borrowed horse is `Hes.loan`: while it is set, `Horse.rec` returns it and nothing is saved.
- Race balance: `V` and `k` in `Canyon.run`. A careful bot wins by about 30 m, a middling one just loses.
- `Drake.FELL.stride` is how the dragon falls to it. Every new boss should do something when `Stride.trip` reaches it.
