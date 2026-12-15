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
