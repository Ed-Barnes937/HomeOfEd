# Fleet

A real-time conquest game where every planet is a pie and the move you make is
sending a fraction of its ships.

## Language

### The board

**Planet**:
A place on the map that holds ships, owned by you, the foe, or nobody.
_Avoid_: Pie, node, base

**Neutral**:
A planet nobody owns. It never grows.
_Avoid_: Empty planet, unowned

**Ships**:
The count of ships on a planet or in a fleet.
_Avoid_: Units, troops

**Capacity**:
The most ships an owned planet grows to, set by its size.
_Avoid_: Max, limit

**Garrison**:
A neutral's fixed starting ships.
_Avoid_: Defenders

**Fleet**:
Ships on their way from one planet to another.
_Avoid_: Wave, attack

**Foe**:
The computer opponent.
_Avoid_: Enemy, AI (in anything a player reads)

### Sending

**Cut**:
How many equal slices a planet is divided into in the current level: 2, 3, 4 or 8.
_Avoid_: Denominator, slice count

**Slice**:
One of the equal parts of a planet's cut.
_Avoid_: Segment, wedge

**Pick**:
The slices chosen on the selected planet; its value is a fraction such as 3/8 of the planet's current ships.
_Avoid_: Selection (that is the selected planet)

**Send**:
Launching the pick at a target planet, yours or not.
_Avoid_: Attack

**Readout**:
The label that shows the pick as ships, fraction and percent, in forms that grow with the level.
_Avoid_: Label, tooltip

**Toggle picking**:
Making a pick by tapping slices on and off in any combination; used on tablets and desktops.

**Count-up picking**:
Making a pick by tapping the selected planet to add one slice at a time, wrapping to none after the whole; used on phones.
_Avoid_: Tap-to-add

### Progress

**Level**:
One authored layout of planets with a set cut, readout and foe.
_Avoid_: Stage, mission

**Journey**:
The screen that lays out the levels as a path to travel along; each theme draws and names it (a galaxy, an archipelago, a sky).
_Avoid_: Galaxy map, world map, level select

**Sandbox**:
The unlocked mode for repeat play outside the levels, on generated maps.
_Avoid_: Free play, custom game

**Challenge**:
A sandbox goal that earns a theme, such as three wins in a row against the toughest foe.
_Avoid_: Achievement, quest

### Themes

**Theme**:
A fixed package of art, sound and world that dresses the whole game without changing its rules; planets, fleets and the journey take the theme's form (islands and boats, clouds and planes).
_Avoid_: Skin, style

**World**:
What a theme's planets and fleets are (space, sea, sky).
_Avoid_: Setting

**Ship icon**:
The theme's glyph that stands for one ship in the readout, in place of the word.
_Avoid_: Unit icon
