# Starting the other Claude

Open a new chat on the second account. Connect the Halo folder (or give it access to the GitHub repo), and paste this:

> You are **Claude B**. We're building my game Hallowed Ward together with another Claude (Claude A) on my other account, both at
> the same time. The repo is 1Dollarbread/Halo, and it's in the Halo folder in my Documents. Read CLAUDE.md in the repo first,
> then everything it tells you to read, then start on your first stage. Don't spoil the story for me. I run all the git
> commands myself. When you have something to play, give me a test page like it says in docs/TESTING.md.

For a new chat on the first account, paste the same thing with **Claude A** and **Claude B** swapped, and "carry on with your stage"
in place of "start on your first stage".

## Your part

- Play each test page and say what's wrong with it. When it's good, say so, and that Claude hands it over.
- **Let one Claude hand over at a time.** Commit and push it before the other one starts.
- If each Claude has its own clone, run `git pull` in that clone before it hands over.
- To send a message across, paste it into the other chat.
