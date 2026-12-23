# 0152 - fleet: shift and ctrl click set the whole pick

- **Status:** Accepted
- **Date:** 2026-12-23

## Context

A pick of eighths takes up to eight taps, while the foe sends any fraction at
once. On the tough levels, where every foe planet sends each think, that costs
the player more than the strategy does.

## Decision

- **Shift+click** on a planet of yours selects it and picks every slice.
  **Ctrl+click**, or cmd+click, picks half, rounded up to whole slices: 1/2, 2/3,
  2/4 or 4/8. Shift wins when both are held.
- It sets the pick rather than toggling it, so repeating it changes nothing.
- On another planet of yours it moves the selection there, even with a pick
  waiting. Reinforcing stays a plain click.
- On any other planet, or empty space, the keys are ignored, so a key still held
  while sending does no harm.
- The board cancels the context menu when ctrl is held, because macOS turns
  ctrl+click into a right click.

## Consequences

- Both pick modes have the shortcuts, but touch players without a keyboard do not.
- Nothing in the game shows the shortcuts yet.
