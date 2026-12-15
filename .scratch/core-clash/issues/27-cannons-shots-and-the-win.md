# 27 - Cannons, shots and the win

**What to build:** A whole match runs. Cannons take turns drawing from their side's pool on a steady beat
and fire shots worth up to 8. Shots fly in our own swept-circle code over a grid of shot-layer
parts, not in Box2D, and cannot tunnel. They break the other side's blocks and cores, and the
side whose last core breaks is out. See the spec's "Core destruction rules" and "The stack".

**Blocked by:** 26 (Collect and double)

**Status:** ready-for-agent

- [ ] Cannon, block and core exist as part kinds; a cannon has an aim set by the builder with a small sweep, and a firing-style setting with one value
- [ ] Each shot takes what it can from the pool, up to 8, in sizes worth 1, 2, 4 and 8; a side's cannons take turns
- [ ] Shots fly straight, bounce off walls, pass through their own side's blocks and cores, and damage the first enemy block or core they hit
- [ ] A shot that breaks something carries on with the value it has left
- [ ] Opposing shots that meet: the smaller pops and the bigger shrinks by that much; equal shots both pop
- [ ] Shots vanish at the arena edge and fade after the set number of steps in flight
- [ ] The shot cap holds; shots over it wait in the pool
- [ ] Shot rules live in the engine; a part only declares that it can be hurt and its health, and hears that it was hit or broke
- [ ] Moments are emitted for cannon fires, shots meet, block cracks, block breaks, core cracks and core breaks, and the win
- [ ] The mode retires a side when its last core breaks and reports a ranking; both last cores breaking on one step is a tie
- [ ] The headless runner goes from a map and a seed to a ranking; shots are in the fingerprint
- [ ] Toy box draws the cannon (visibly fuller as its pool backs up), the block and core with their damage, and one shot design at eight sizes

**Notes:** This is one of the two largest tickets. If it will not fit one context, split at the natural line: firing and flight first, then damage, cancelling and the win.
