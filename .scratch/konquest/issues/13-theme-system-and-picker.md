# 13: Theme system and picker

**What to build:** Themes become a full system (ADR 0114). A theme package draws the board and journey, gives menu tokens, the ship icon, three sounds, a reduced-motion behaviour, a world label for the journey's name, and an unlock rule (start, level n won, or challenge met). The registry carries the foundation themes and the themes epic's Neon (level 6), Islands (level 9) and Crayon (challenge) as defined but unbuilt; unbuilt themes never appear in the picker.

A theme picker button on the journey shows unlocked themes and locked ones greyed with an unlock icon (a level number or the challenge mark). The choice is remembered per player. Deep space is finished as the default theme.

**Blocked by:** 08, 10

**Status:** ready-for-agent

- [ ] Unit (the theme rules, run over every built theme): distinct outline styles for you, foe and neutral; slice-line contrast against planet fill; a ship icon; three sounds; a reduced-motion behaviour
- [ ] iwft: the picker opens from the journey, shows locked and unlocked themes, and switching applies to board, journey and menus
- [ ] iwft: the chosen theme is remembered across a reload and per player
- [ ] iwft: a theme unlocks when its rule is met (tested with a fixture theme)
- [ ] Deep space checked by eye from real-GPU screenshots (armoury's script) by a fresh reviewer
