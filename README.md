# Sewar Sidou, portfolio

An old computer in a green meadow. Take something from the desktop, feed it to the computer, and dive through its screen into a world of its own.
Made for Assignment 3 of *AI in Accounting and Business* at SDU, autumn 2026, and still growing.

**Run it:** `python3 -m http.server` in this folder. There is no build step and there are no libraries.

| File | What it is |
|---|---|
| `disks.js` | Everything on the desktop. Delete an entry and its folder in `worlds/`, and it is gone from the whole site. |
| `words.js` | What the computer says, and the page about me. |
| `computer.js` | The desktop: picking things up, feeding, the dive, eject. |
| `field.js`, `face.js` | The meadow (day, night, flowers) and the face on the screen. |
| `worlds/<name>/world.js` | One world per disk. Each gets an empty page and cleans up after itself, so they never touch each other. |

**A new disk:** add an entry in `disks.js`, a `worlds/<name>/world.js` that exports `function(root, ctx)` and returns a clean-up function, and a picture in `art/things/<id>.webp`.

**The host:** the computer talks (`words.js`) and comes along into every world (`host.js`, `ctx.host`). `off:true` in `disks.js` hides a disk everywhere.

**Controls:** click or drag things, type on the keyboard, press the mouse or the green light. Escape ejects. "All work" lists everything as plain text. With reduced motion turned on, nothing flies or zooms.

**How AI was used:** Claude Code wrote the code, the 3D scenes and the first draft of the texts. I set the direction, rejected the versions that weren't right and checked the content. The meadow picture comes from an earlier project I made with ChatGPT.
The answers in "You are the AI" are real replies. Each one shows when it was recorded.
