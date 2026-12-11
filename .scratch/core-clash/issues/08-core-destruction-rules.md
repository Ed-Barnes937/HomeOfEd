# Core destruction rules, anew

Type: grilling
Status: claimed
Blocked by: 01

## Question

What are the rules of our core destruction mode, designed afresh rather than ported from the prototype? The parts roster, how marbles become shots, what shots do, teams and sides, how a match ends, and the tunable numbers. What must a six-year-old be able to understand by watching?

## Working notes (ticket still open, 2026-12-11)

Round 1, agreed with Ed:

- **Marbles become shots through a pool.** A marble that lands in a collector
  adds to its side's shared pool; every cannon on that side draws from it.
- **One arena, two layers.** Marble runs and the battlefield may overlap. No
  placement zones in the rules; starter maps keep them apart by convention and
  the look tells the layers apart.
- **A part's side comes from the half it sits in**, with a visible centre line.
- **Match length:** 2 to 3 minutes at 1x.
- **Ending:** a side is out when its last core breaks. No result on points:
  after the target length an overtime escalates until a core breaks.
- **Parts box:** about ten parts and one kind of shot to start, built so parts
  and shot kinds can be added or extended later.
- **No reading needed (hard rule):** every state that matters has a physical
  look. Numbers are an extra, never the only signal.

Round 2, agreed with Ed:

- **Droppers:** each dropper releases at its own set rate, so a dropper behaves
  predictably for a child. Marble numbers are kept in check by limiting how
  many droppers a side may place (Ed chose this over a fixed supply per side).
- **Marbles keep one size.** A marble that scores does not grow.
- **Marble-layer parts serve any marble.** A marble keeps its side wherever it
  rolls and a collector credits the marble's own side. No centre wall for
  marbles.
- **Shots** fly straight, bounce off walls, pass through their own side's
  blocks and cores, and damage the first enemy block or core they hit.
  Opposing shots cancel.
- **Cannons:** aim set by the builder, small sweep, indestructible in the
  first release. In time a cannon may carry settings a child can choose, so
  the cannon is designed to take options.
- **Part limits:** a limit per part kind, per side, shown as icons left in the
  tray. The rules keep supply equal, not builds.
- **No bonus marbles** for breaking blocks.
- **The ten parts:** core, block, cannon, dropper, collector, doubler, peg,
  spinner, wall, bumper.
- **No hard stop and no draw.** A match that cannot finish just runs until the
  children pause or stop it.
- Unfilled: how marbles feed cannons in MIKAN's own videos (the research could
  not watch them). It no longer blocks anything.

Round 3, agreed with Ed:

- **Shots carry a value.** A cannon fires on a steady beat. Each shot takes
  what is in the pool, up to the biggest size, in four sizes worth 1, 2, 4 and
  8, shown by size and colour. Marbles use the same four values, by look only.
- **Shot meets shot:** the smaller pops and the bigger shrinks by that much.
- **Smash-through:** a shot that breaks a block carries on with the value it
  has left.
- **One firing style ships**, stored as a cannon setting so other styles can
  be added as choices later.
- **Overtime is deferred** (this replaces the round 1 overtime line). Ed: easy
  to add if stalled matches turn out to be a problem, hard to get right
  without something to feel. So the first release has no clock and no
  overtime: a side is out when its last core breaks, and a match that never
  gets there runs until the children stop it.
- **Stuck marbles** fade away after a few seconds without moving. A marble
  that falls out of the bottom is lost.
- **Shots vanish at the arena edge** and fade after a few seconds of flight.

Round 4, agreed with Ed:

- **What a shot can touch, by default:** walls bounce shots, enemy blocks and
  cores take damage, everything else lets shots through. Ed raised a settings
  menu per part to change such defaults (still being settled).
- **What a six-year-old must be able to read by watching** (the look and
  editor tickets have to pass these, with no number needed for any):
  1. Which side is which (colour and the centre line).
  2. Droppers make marbles; collectors eat them.
  3. A doubler makes a marble brighter (four looks).
  4. A brighter marble going in means a bigger shot coming out. A pool that
     is backing up shows on the cannons themselves filling up.
  5. When shots meet, the bigger one wins, so the line where they meet shows
     who is ahead.
  6. Blocks and cores crack as they are hurt.
  7. A side whose last core breaks is out, and the other side has won.
- **Starting numbers**, held in one rules object and tuned by play and the
  balance harness. They are starting values, not decisions, and children
  cannot change them in the first release.

  | Setting | Starting value |
  | --- | --- |
  | Dropper rate | 1 marble every 0.7 s |
  | Limits per side | 3 cores, 4 cannons, 4 droppers, 4 collectors, 3 doublers; other kinds limited only by the overall part cap |
  | Cannon beat | 1 shot every 0.25 s while the pool has anything |
  | Core / block health | 20 / 3 |
  | Shot flight before fading | 5 s |
  | Stuck marble fades after | 3 s still |
  | Caps | 300 marbles, 1,500 shots, 500 parts (from the performance bar) |

Round 5, agreed with Ed:

- **Part settings.** Each part kind can declare a few settings with defaults,
  opened by tapping the part, icons only (Ed's idea). The first release ships
  two: **stops shots**, the same toggle on wall (on by default), cannon, peg
  and bumper (off by default), where a part that stops shots bounces them like
  a wall and takes no damage; and **spinner direction**. Firing styles join
  the cannon's settings later. The spinner does not get "stops shots" yet (a
  moving part that bounces fast shots is an engine question). If the editor
  prototype shows a six-year-old cannot use the menu, parts stay at their
  defaults and no rule changes.
- **The doubler sends the marble back** (Ed's idea, replacing a pass-through
  doubler). A marble that lands in a doubler is doubled and returns to the
  dropper it started from, coming out in place of that dropper's next fresh
  marble, so a dropper's rate never changes. A brightest marble goes round
  again unchanged. The return needs a visible streak back to the dropper
  (added to line 3 of the reading list).
- **The wall fortress is left alone.** A core walled in completely cannot be
  hit and the match just runs. "A core no shot can reach" goes to the
  kid-proofing fog to decide whether the editor points it out.
