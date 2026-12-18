# Core destruction rules, anew

Type: grilling
Status: resolved
Blocked by: 01

## Question

What are the rules of our core destruction mode, designed afresh rather than ported from the prototype? The parts roster, how marbles become shots, what shots do, teams and sides, how a match ends, and the tunable numbers. What must a six-year-old be able to understand by watching?

## Answer

Grilled with Ed over five rounds, 2026-12-11. Designed afresh: where a rule
matches the prototype it was chosen again, not carried over.

**The match in one paragraph.** Two sides face each other across a centre
line. Droppers release marbles, which tumble through whatever the children
built. A marble that lands in a collector adds its value to its side's pool. A
marble that lands in a doubler goes back to the top, brighter. Cannons turn
the pool into shots, bigger shots for bigger values. Shots break the other
side's blocks and cores. A side whose last core breaks is out.

**Sides**

- Two sides ship. A part belongs to the half of the arena it sits in, with a
  visible centre line. Nothing to choose, and either child can build either
  side.
- One arena, two layers: marble runs and the battlefield may overlap. No
  placement zones in the rules. Starter maps keep the two apart by convention
  and the look tells the layers apart.

**Marbles**

- Each dropper releases at its own set rate, so a dropper behaves predictably
  for a child. Marble numbers are kept in check by limiting how many droppers
  a side may place (Ed chose this over a fixed supply per side).
- A marble carries a value of 1, 2, 4 or 8, shown by look only. Marbles keep
  one physical size, so a run never jams on a big one.
- A marble keeps its side wherever it rolls, and parts on the marble layer
  serve any marble. No centre wall for marbles.
- A marble that falls out of the bottom is lost. A marble that has not moved
  for a few seconds fades away, so jams clear themselves.
- No bonus marbles for breaking blocks.

**Doubler and collector: the two places a marble can end up**

- **Collector:** eats the marble and adds its value to the pool of the
  marble's own side.
- **Doubler** (Ed's design): doubles the marble and sends it back to the
  dropper it started from, where it comes out in place of that dropper's next
  fresh marble. The dropper's rate never changes and the marble count stays
  bounded. A brightest marble goes round again unchanged. So the doubler
  competes with the collector: cash in now, or go round again brighter.

**Cannons and shots**

- Each side has one shared **pool**. Its cannons take turns drawing from it.
- A cannon fires on a steady beat while the pool has anything. Each shot takes
  what it can from the pool, up to 8, in four sizes worth 1, 2, 4 and 8. Size
  and colour show the value. Good building raises shot power, not shot count.
- Aim is set by the builder; in play the cannon swings around it, 20 degrees each
  way every 4 seconds, resting at the aim and briefly at each end (ticket 51, ADR 0143). Cannons cannot be destroyed
  in the first release.
- One firing style ships. It is stored as a cannon setting so others ("rapid
  small shots", "save up for a huge one") can be added as choices later.
- Shots fly straight, bounce off walls, pass through their own side's blocks
  and cores, and damage the first enemy block or core they hit.
- A shot that breaks a block or a core carries on with the value it has left.
- When opposing shots meet, the smaller pops and the bigger shrinks by that
  much. Equal shots both pop. The line where shots meet shows who is ahead.
- Shots vanish at the arena edge and fade after a few seconds of flight.

**How a match ends**

- A side is out when its last core breaks; the other side wins. No result on
  points.
- No clock, no overtime and no draw in the first release. A match that cannot
  finish runs until the children pause or stop it; it does not always have to
  end. Target length for a typical match is 2 to 3 minutes at 1x, reached by
  tuning the numbers.
- Overtime (shots escalating after the target length) was agreed in round 1
  and then deferred by Ed: easy to add if stalled matches turn out to be a
  problem, hard to get right without something to feel.
- A core walled in completely cannot be hit. That is allowed: it is a
  discovery, and the match just runs.

**The parts box**

- Ten parts to start: core, block, cannon, dropper, collector, doubler, peg,
  spinner, wall, bumper. One kind of shot. Ed: ten is the start, and the box
  must be built so parts and shot kinds can be added or extended later.
- A limit per part kind, per side, shown as icons left in the tray. No sums
  for a six-year-old, and neither child can use up the other's parts. The
  rules keep supply equal, not builds: a better build should win.
- **Part settings** (Ed's design): each part kind can declare a few settings
  with defaults, opened by tapping the part, icons only. The first release
  ships two:
  - **Stops shots:** one toggle, on by default for the wall and off by default
    for cannon, peg and bumper. A part that stops shots bounces both sides'
    shots like a wall and takes no damage. Every other part lets shots
    through. The spinner does not get this yet (a moving part that bounces
    fast shots is an engine question).
  - **Spinner direction.**
- If the editor prototype shows a six-year-old cannot use the settings menu,
  parts stay at their defaults and no rule changes.

**What a six-year-old must be able to read by watching**

A hard rule: a match can be followed without reading a single number. Numbers
may appear as an extra for the older child, never as the only signal. The look
and editor tickets have to pass these seven:

1. Which side is which (colour and the centre line).
2. Droppers make marbles; collectors eat them.
3. A doubler makes a marble brighter (four looks) and sends it back, with a
   visible streak to its dropper.
4. A brighter marble going in means a bigger shot coming out. A pool that is
   backing up shows on the cannons themselves filling up.
5. When shots meet, the bigger one wins, so the line where they meet shows
   who is ahead.
6. Blocks and cores crack as they are hurt.
7. A side whose last core breaks is out, and the other side has won.

**Starting numbers**

Held in one rules object and tuned by play and the balance harness. These are
starting values, not decisions. Children cannot change them in the first
release.

| Setting | Starting value |
| --- | --- |
| Dropper rate | 1 marble every 0.7 s |
| Limits per side | 3 cores, 4 cannons, 4 droppers, 4 collectors, 3 doublers; other kinds limited only by the overall part cap |
| Cannon beat | 1 shot every 0.25 s while the pool has anything |
| Core / block health | 20 / 3 |
| Shot flight before fading | 5 s |
| Stuck marble fades after | 3 s still |
| Caps | 300 marbles, 1,500 shots, 500 parts (from the performance bar) |

**Carried to later tickets**

- **The engine and mode seam:** a part kind declares settings; "stops shots"
  is in effect which layers a part is on, chosen per part. A marble remembers
  the dropper it started from. Shots carry a value that changes in flight.
  "Side comes from the half" is this mode's rule for two sides, not the
  engine's.
- **The editor for six-year-olds:** the tray shows what is left of each part
  kind; tapping a part opens its settings as icons. Whether a six-year-old
  can use that menu is for the prototype to test.
- **Engine bake-off:** its stress scene stays as it is (the performance bar
  ticket fixed it independently of these rules). These rules sit well inside
  it: 4 droppers and 4 cannons a side.
- **Unfilled:** how marbles feed cannons in MIKAN's own videos. The research
  could not watch them and it no longer blocks anything.

**Terms** (for the app's `CONTEXT.md` once the app exists): **pool** (a side's
store of value waiting to be fired), **collector**, **doubler**, **marble
value**, **shot value**, **part limit**, **part setting**, **stops shots**.
