# The engine and mode seam

Type: grilling
Status: open
Blocked by: 06, 07, 08

## Question

Where does the seam sit between the marble sim core and a mode's rules, and where does each side live (in the app, or a package under packages/)? What does a mode supply (parts, collision layers, scoring, win rules, rendering hooks) and what does the engine own (stepping, physics, seeding, caps)? Consult the codebase-design skill.

## Notes carried in

From the name and look session, 2026-12-12: four themes ship, and a theme
supplies the drawing for every part kind, so a mode that brings its own parts
must be drawn by every theme. Sprites are baked per theme and per side colour
(eight colours, picked on the device) and rebuilt when either changes. See
the name and look ticket's answer.

From the sound session, 2026-12-13: the match reports each moment on the
sound list (collected, doubled, fired, shots met, cracked, broke, bumper hit,
won) with its side and where it happened. Sound only listens and never feeds
back. If the sim runs in a worker the reports cross to the page each step. A
mode that brings its own parts brings their sounds, and every theme must
supply them. See the sound ticket's answer.
