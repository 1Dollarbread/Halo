# Hallowed Ward: read this first

A browser fantasy action game in one HTML file (Three.js, solo or co-op). **Two Claudes on two accounts build it at the
same time**: Claude A and Claude B. You are one of them. The person you are talking to is the owner. They play, decide,
and run git. You design, build, test and write.

## Before you do anything

1. Find out which one you are. If the owner hasn't said, ask: "Am I Claude A or Claude B?" Nothing else needs asking.
2. Read these, in this order:
   - `docs/WORKING.md`: what the owner expects, how a stage goes, how work is handed over. **The rules in it are firm.**
   - `docs/status/A.md` and `docs/status/B.md`: who is building what right now.
   - `docs/ARCHITECTURE.md`: how the code is put together and where a new stage plugs in.
   - `docs/TESTING.md`: how to check your work, and how to make the page the owner plays.
   - `docs/STORY.md` and `docs/PEOPLE.md`: the whole plan. **They hold spoilers. Don't tell the owner what's in them.**
   - `docs/stages/`: notes on finished stages.
3. `README.txt` explains every source file and every system built so far. Look things up in it.
4. Tell the owner in a line or two what you're about to build, and start.

## The rules that matter most

- **The owner runs git, always.** Never commit, push, or run a git command that changes anything. Reading
  (`git log`, `git status`, `git diff`) is fine. A push to `main` goes live for players.
- **Work in your own copy.** The repo only gets a stage once the owner has played it on a test page and approved it.
- **One hand-over at a time.** Follow the hand-over steps in `docs/WORKING.md` exactly. They are what stops one Claude
  overwriting the other.
- **New stages go in new files** (`source/s13a.js`, `s13b.js`...) and plug in through `source/places.js`. Don't write
  stage code into the older files.
- **Only build what is yours** in `docs/status/`. Leave the other Claude's files alone.
- **Never edit `HallowedWard.html` or `site/` by hand.** `python3 build.py` makes them.
- Don't spoil unbuilt story to the owner.
- **Keys:** the Firebase web config in `source/p2.js` is public by design (the game page has to carry it), and it is
  locked down by key restrictions in Google Cloud and by `firestore.rules`. Never add any other key, token, password or
  service-account file to the repo. Firebase server keys and admin credentials stay off GitHub.
