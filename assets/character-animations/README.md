# fnlsg character animations

The character from Ashwini's .NET developer avatar image, animated performing
each task action — the same state system as Muse's animated avatar.
Every action is provided as an MP4 loop (720×720, the Muse avatar format)
and a GIF (360×360).

| Action | Files | What he does |
|---|---|---|
| Idle | `idle.mp4`, `idle.gif` | Breathes, blinks, warms his smile, slight head tilt |
| Waking | `waking.mp4`, `waking.gif` | Sleepy nod, eyes open, big stretch and yawn, shakes awake |
| Working / thinking | `working-thinking.mp4`, `working-thinking.gif`, `working-thinking.webm` | Strokes his beard, eyes searching, idea lands, points up |
| Making something | `making-something.mp4`, `making-something.gif` | Types on a glowing holographic keyboard, sparkles, proud grin |
| Waiting | `waiting.mp4`, `waiting.gif` | Glances sideways, checks smartwatch, taps fingers, sighs |
| Milestone / done | `milestone-done.mp4`, `milestone-done.gif` | Fist pump, two thumbs up, confetti, satisfied nod |
| Connecting | `connecting.mp4`, `connecting.gif` | Taps his headphone, listens as signal arcs ripple, nods, thumbs-up |

For the website, use the `web/` folder: 480×480 MP4s at roughly
90–350 KB each, with `autoplay loop muted playsinline`. The full-size
720×720 MP4s and GIFs are for sharing and other uses. Suggested flow on fnlsg.in:
waking on first load, connecting while a section loads, working-thinking
while an answer streams, milestone-done briefly on completion, idle otherwise.
