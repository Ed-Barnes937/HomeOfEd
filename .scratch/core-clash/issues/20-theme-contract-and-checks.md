# The theme contract and its checks

Type: grilling
Status: open
Blocked by: none

## Question

Exactly what must a theme supply (a drawing per part kind, marbles, shots, the mode layer, effects per moment, a sound per moment), what do the automatic checks measure and what are their pass marks, and what does a new part or a new mode owe every theme?

## Notes carried in

- From [The engine and mode seam](09-engine-and-mode-seam.md): each theme holds a drawing for every part kind by name, with no default, and a missing one fails a check. A mode gets one draw layer for its own state, drawn by the theme. Themes draw through a view. Every moment on the list is owed a sound by every theme.
- From [Engine bake-off on the Air](06-engine-bake-off.md): WebGL2, instanced, on the main thread. Pixels needs hard pixels without smoothing; neon needs additive blending.
- From [Name and look](11-name-and-look.md): sprites are baked per theme and per side colour and rebuilt when either changes; every theme is checked against every allowed colour pair.
- From [Sound](13-sound.md): one fixed sound list that every theme supplies.
- From [Kid-proofing](12-kid-proofing.md): the shelf pictures are drawn by the theme; wiggle (hint), shake (refusal) and a greyed Play are states every theme must draw.
