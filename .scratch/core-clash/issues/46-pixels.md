# 46 - Pixels

**What to build:** The pixels theme. Hard pixels: every part is a small outlined sprite with a few colours that moves a pixel at a time; spinners and cannons turn in steps; shots may be diamonds. It supplies the whole theme contract, including its own
code-made match sounds and its treatment of the shared recordings, and changes nothing about
how a match plays. See [name and look](11-name-and-look.md); the look prototype (branch
`core-clash-look-prototype`) is the reference for how it should feel.

**Blocked by:** 43 (Theme contract, checks and the sheet)

**Status:** ready-for-agent

- [x] The theme supplies everything on the theme contract; the completeness check passes
- [x] The tell-apart checks pass for all 20 pairs with the recorded pass marks unchanged; a failure is fixed in the theme
- [x] Orange and teal pass the colour-blind run; the report is updated
- [ ] The theme appears in the paintbrush panel and on the sheet
- [ ] The page furniture is restyled
- [ ] The seven-line watch test from the spec holds
- [x] Sizes and behaviour in the match are unchanged from toy box
- [x] Drawn without smoothing, with stepped motion for wiggle and shake (44p, 01fd931d)
- [ ] The recordings get the lofi treatment

**Notes:** After this lands, the performance guard's trigger applies: a new theme means an Air check is due, and the bench should use the heaviest theme.
