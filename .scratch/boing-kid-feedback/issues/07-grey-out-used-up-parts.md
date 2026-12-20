# 07 - Grey out a tray part that is used up

Status: ready-for-agent
Type: task

Ed (2026-12-20): "Can we also grey out the map items if they're at build limit."

The tray (`apps/boing/src/pages/editor/Tray.tsx`) shows a row of dots per side for a
limited part kind (`supplyOf` in `build.ts`), but the picture looks the same when none are
left, so a child only finds out from the shake.

## Wanted

- A tray part is greyed out when it cannot be stamped anywhere: every side has none left
  of that kind, or the build is at the overall part cap (then every kind greys). A kind
  with some left on one side only is not greyed; its dots already say which side is out.
- Greyed is a look, not a lock: the button still takes a tap and still answers with the
  shake and the "none left" sound, and it un-greys as soon as a part of that kind is binned,
  cleared or undone. If the greyed kind is armed when it runs out, it stays armed-looking
  enough that the child can tell what is selected.
- The grey is told apart from the locked look used while a match runs, holds in all four
  themes, does not rely on colour alone for the state (expose it to assistive tech, for
  example `aria-description` or a data attribute plus the dots), and keeps the hint wiggle
  from showing on a greyed part.
- "Can it be stamped anywhere" is one pure function beside `supplyOf`, unit tested; one
  iwft places cores up to the limit on both sides and sees the tray part grey, then bins
  one and sees it clear.
