# 26 - Collect and double

**What to build:** The core destruction mode appears, with the first half of its rules. Two sides face each
other across a centre line and a part belongs to the half it sits in. A marble landing in a
collector is eaten and adds its value to its own side's pool. A marble landing in a doubler is
doubled and sent back to the dropper it started from, where it comes out in place of that
dropper's next fresh marble. See the spec's "Core destruction rules" and
[the rules ticket](08-core-destruction-rules.md).

**Blocked by:** 24 (A marble falls, headless)

**Status:** ready-for-agent

- [ ] A mode supplies its parts list, part limits, a rules object of tuning numbers, the side-from-position function, its state, who is out and a ranking; the engine never looks at the centre line
- [ ] The rules object holds the spec's starting numbers and is handed over at setup, not stored in a map
- [ ] A marble keeps its side wherever it rolls; marble-layer parts serve any marble
- [ ] A collected marble raises the pool of the marble's own side by its value and emits a "marble collected" moment with side and place
- [ ] A doubled marble returns from its own dropper one value up (1, 2, 4, 8), replacing that dropper's next fresh marble; the dropper's rate does not change; an 8 goes round unchanged; a "marble doubled" moment is emitted
- [ ] The snapshot carries what a theme needs to draw the streak from doubler to dropper
- [ ] Toy box draws the collector, the doubler, the four marble values and the streak
- [ ] Pools are part of the fingerprint
- [ ] All of the above is tested through the headless runner on small hand-built maps
