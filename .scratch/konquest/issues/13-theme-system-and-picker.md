# 13: Theme system, with Deep space finished

**What to build:** Themes become a full system (ADR 0114). A theme package draws the board and journey, gives menu tokens, the ship icon, three sounds, a reduced-motion behaviour, a world label for the journey's name, and an unlock rule (start, level n won, or challenge met). The registry carries the foundation themes and the themes epic's Neon (level 6), Islands (level 9) and Crayon (challenge) as defined but unbuilt; unbuilt themes are marked so no player-facing list can show them. Deep space is finished as the default theme. The picker is ticket 21.

**Blocked by:** 08, 10

**Status:** done (merged into konquest-clone, 2026-12-08)

- [ ] Unit (the theme rules, run over every built theme read from the registry): distinct outline styles for you, foe and neutral; slice-line contrast against planet fill; the 3:1 contrast bar from ticket 20 (pick fill, planet fill, "you" ring, board) with picks filled in place; a ship icon; three sounds; a reduced-motion behaviour
- [ ] Unit: unlock rules (start, level n won, challenge met) evaluate correctly against a player's progress
- [ ] Deep space draws only through its theme package; the board, journey and menus read the active theme
- [ ] Deep space checked by eye from real-GPU screenshots (armoury's script) by a fresh reviewer
