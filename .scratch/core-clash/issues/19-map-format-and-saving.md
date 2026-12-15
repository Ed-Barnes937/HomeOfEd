# Map format and saving

Type: grilling
Status: open
Blocked by: none

## Question

What is the shape of a saved map, how is it versioned, and where is it kept on the device? What happens to a saved map when a part kind, a setting or a limit changes in a later release? Does anything need designing in now so maps can later be shared by link (size, encoding)?

## Notes carried in

- From [The engine and mode seam](09-engine-and-mode-seam.md): a map holds parts and their settings. Tuning numbers live in the mode's rules object and are not saved. A part's side comes from where it sits, so it need not be stored. A map belongs to a mode.
- From [Name and look](11-name-and-look.md): theme and side colours are device settings, not map data.
- From [The editor for six-year-olds](10-editor-for-six-year-olds.md): linked twins across the mirror line; whether the link is saved is a question for here.
- boing is a stateless app (no database), so saving is on the device.
- From [Kid-proofing](12-kid-proofing.md): the open map saves itself continuously; up to six own maps on a shelf, each shown as a small picture drawn from the map (not a stored image); starters are built-in maps in the same format, copied on open; "which map was open" and "has a match ever been played" are device state beside the maps.
- From [Determinism](17-determinism.md): a match is identified by map, seed and release; no seed or match is saved to the device in the first release; no promise that a map plays the same after a release.
