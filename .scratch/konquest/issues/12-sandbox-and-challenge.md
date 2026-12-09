# 12: Sandbox and challenge

**What to build:** Winning level 9 unlocks the sandbox: games on freshly generated maps with settings for cut, readout form, foe strength (the presets from 07, toughest equal to level 9's) and map size, all remembered.

The map generator places home planets and half the others for you, mirrors them for the foe and adds neutrals around the middle, so maps are fair by construction.

The challenge: win 3 sandbox games in a row against the toughest foe. A loss or a quit against the toughest foe resets the streak; games against weaker foes neither count nor reset. The streak shows in the sandbox. Meeting it is recorded as the challenge met (its theme, Crayon, is built in the themes epic).

**Blocked by:** 09

**Status:** done (merged into konquest-clone, 2026-12-07)

- [ ] Unit: generated maps are mirrored and deterministic per seed for each size
- [ ] iwft: the sandbox is locked until level 9 is won, then opens from the journey
- [ ] iwft: settings apply to the game and are remembered
- [ ] iwft: the streak counts up on toughest-foe wins, resets on a loss or quit, ignores weaker foes
- [ ] iwft: three in a row records the challenge as met
