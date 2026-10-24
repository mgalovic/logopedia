# Game harness

Runs a single mini-game with a mock `ctx` (no session, no state changes).

```
python3 -m http.server 8000      # from the project root
open "http://localhost:8000/dev/harness.html?game=cage&sound=s&step=1&mode=together"
```

| Parameter | Meaning |
|---|---|
| `game` | Game id from `js/games/index.js` |
| `sound`, `step`, `mode` | As in the session (`mode=alone` auto-answers the judge) |
| `trials` | Override the number of trials |
| `modelFirst=0` | Words without the model first |
| `fast` | Captions instead of speech (quicker) |
| `nomic` | Pretend there is no microphone (tests the hold pad) |
| `auto=yes` / `auto=mix` | Auto-judge (mix = every third answer "again") plus a monkey that taps the child's buttons – for unattended runs |
| `nostart` | Start without the tap-to-start overlay (audio may stay locked) |

Errors appear in a red box; the status line shows `DONE {n, ok}` when the game returns. Keyboard: Enter/→ = Áno, Backspace/← = Ešte raz.
