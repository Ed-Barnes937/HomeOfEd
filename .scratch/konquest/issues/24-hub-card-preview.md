# 24: A real hub card preview for Fleet

**What to build:** Ticket 18 shipped Fleet's hub card with a placeholder preview: `drawFleet` in `apps/hub/src/pages/HomePage.tsx` strokes one static circle split into quarters, which reads as a pie chart, not Fleet. The orchestrator's brief caused it by assuming hub cards hold image art; they are code-drawn, animated canvas previews, so this is agent work. Replace it with a looping preview in the style of the other cards (`drawBoop`, `drawSilt`, `drawArmoury` as references): a few planets drawn as pies with ship counts, a slice picked and filling in, and a fleet travelling from a "you" planet (blue) to a foe's (orange), then landing and the target changing hands. It reuses the card's existing `darkRef`, `drive` and `drivePreview` plumbing, reads well at card size in light and dark mode, and respects the hub's reduced-motion handling as the other previews do. Card data, link and tests from 18 stay as they are.

**Blocked by:** None

**Status:** done (PR #248, merged by Ed 2026-12-09)

- [x] `drawFleet` animates (frames differ over time) and draws in both light and dark mode
- [x] Reduced motion behaves as the other previews do
- [x] Hub lint, typecheck and tests green (`pnpm --filter hub run ...`)
- [x] Screenshots of the whole 10-card grid, light and dark, desktop and phone width, in `look/24/`; Ed approves the look
- [x] One PR to main (#248); Ed merged
