# Fleet - the foundation epic

**Status:** ready-for-agent
**Raised:** 2026-12-06 by Ed, from the grilled pitch (2026-12-05).
**Glossary:** Fleet's `CONTEXT.md` (drafted in this folder, moves into the app in its first ticket).
**Tickets:** [issues/](issues/) 01-18; 17 (go-live) is Ed's, 18 (hub card) is its own PR to main.
**ADRs:** [0114](../../docs/adr/0114-fleet-themes-dress-the-whole-game.md) (a theme dresses the whole game).

The tracker folder keeps its working title, `konquest`; the app is **Fleet**.

## Problem Statement

Kids aged 6 to 12 back away from anything that looks like formal learning, and
fractions are where many of them decide they "can't do maths". Quizzes and
worksheets ask them to calculate before they have a feel for size: is a quarter
of that bigger than all of this? There is nothing on HomeOfEd that builds that
feel through play, and the parent has no game to hand a child that teaches
fractions without looking like a lesson.

## Solution

Fleet is a real-time conquest game. Planets grow ships; you capture planets by
sending ships at them. Every planet is drawn as a pie, and the only way to send
is to pick slices of it: half, three quarters, five eighths. Whether you win
depends on judging "is my pick bigger than everything on that planet?" and
keeping the rest at home, so fractions are the move you make, never a question
you answer. The ship count is always shown, so the child sees the result of
their judgement.

The child travels a journey of nine levels. Each one adds one thing: finer cuts
(halves, quarters, thirds, eighths), richer readouts (ships, then fraction,
then percent), and a sharper foe. After the journey comes a sandbox of random
maps with a challenge. A theme picker dresses the whole game, from a painted
deep-space look to pencil on paper, and finishing levels unlocks more themes.
It plays on a tablet or desktop, and on a phone with a simpler way to pick. It
needs no reading at all.

## User Stories

### Starting and finding your way

1. As a child, I want to open Fleet and land on the journey, so that I can see where I am and what to play next.
2. As a child, I want the journey to be a single path of levels, so that I always know which one is next.
3. As a child, I want finished levels to light up, so that I can see how far I've come.
4. As a child, I want levels I haven't reached to be locked until I finish the one before, so that each one builds on the last.
5. As a child, I want to replay any level I've finished, so that I can go back to a favourite or do better.
6. As a child, I want the sandbox to be the last stop on the journey, so that I can see there's something to reach for.
7. As a child who can't read yet, I want nothing on any screen that I need to read to play, so that I can play on my own.
8. As a parent, I want Fleet behind the estate gate like the other apps, so that only my family can reach it.
9. As a parent with more than one child, I want each child's progress kept separately on a shared tablet, so that one sibling doesn't skip another's levels.
10. As a child, I want my progress kept when I close the tab and come back, so that I don't have to start again.
11. As a child on a phone, I want the game laid out for portrait, so that I can play holding the phone normally.
12. As a child on a tablet, I want the game laid out for landscape, so that the planets are big and easy to tap.

### The board

13. As a child, I want my planets, the foe's planets and neutral planets to look clearly different, so that I know what's mine.
14. As a colour-blind child, I want owners marked by outline (solid for mine, dashed for the foe's, none for neutral) as well as colour, so that I can tell them apart.
15. As a child, I want every planet to show its ship count, so that I know how strong it is.
16. As a child, I want my planets to grow ships over time, so that waiting makes me stronger.
17. As a child, I want bigger planets to grow faster and hold more, so that big planets are worth capturing.
18. As a child, I want a planet to stop growing when it's full, so that I learn that ships sitting at home are wasted.
19. As a child, I want neutral planets to hold a fixed garrison that never grows, so that I can plan how much to send.
20. As a child, I want fleets to fly in a straight line and show their ship count, so that I can see what's coming and how big it is.
21. As a child, I want fleets to pass each other without fighting, so that the board stays easy to read.

### Picking and sending (tablet and desktop)

22. As a child, I want to tap my planet to select it, so that I can choose what to send from it.
23. As a child, I want the selected planet to grow a little and show its slice lines, so that the slices are big enough to tap.
24. As a child, I want to tap slices on and off in any combination, so that I can make any pick the cut allows.
25. As a child, I want my pick to stay the same fraction while the planet grows, so that "half" always means half of what's there now.
26. As a child, I want to tap any other planet to send my pick there, so that sending takes as few taps as possible.
27. As a child, I want to send to my own planet to reinforce it, so that I can move ships where they're needed.
28. As a child, I want to tap another of my planets with nothing picked to switch to it, so that I can change my mind quickly.
29. As a child, I want to tap empty space to deselect, so that I can back out of a pick.
30. As a child, I want picking the whole pie to send every ship, so that I can go all in when I choose to.

### Picking on a phone

31. As a child on a phone, I want to make a pick by tapping my planet once per slice, so that I don't have to hit tiny slices.
32. As a child on a phone, I want my first tap to select the planet and pick one slice, so that a pick starts straight away.
33. As a child on a phone, I want slices to fill clockwise from the top as I tap, so that I can see the pick growing.
34. As a child on a phone, I want a tap after the whole pie to clear the pick, so that I can start again without deselecting.
35. As a child on a phone, I want to tap a target to send, the same as on a tablet, so that only the picking is different.
36. As a child holding a tablet in portrait, I want to keep toggle picking, so that the controls don't change just because I turned it.

### The readout

37. As a young child, I want early levels to show only how many ships my pick sends, so that I start with what I understand.
38. As a child, I want later levels to show the fraction beside the ships ("3/8 · 7"), so that I connect the slices to how fractions are written.
39. As an older child, I want the last levels to show the percent as well ("2/8 · 25% · 5"), so that I see fractions and percentages as the same thing.
40. As a child, I want 2/4 and 4/8 kept as they are, not simplified, so that I can notice they're the same as a half.
41. As a child, I want ships shown with the theme's ship icon rather than a word, so that I can read it before I can read.
42. As a child, I want the readout to show exactly the number of ships that will leave, so that I can trust it.
43. As a child, I want a pick worth no ships to refuse to send and give me a sign (a shake, or a colour change with reduced motion), so that I know why nothing happened.

### Combat, winning and losing

44. As a child, I want my arriving ships to knock out defenders one for one, so that the rule is simple to judge.
45. As a child, I want a planet to become mine when its ships drop below zero, so that I know I need more than it has, not just as many.
46. As a child, I want several fleets arriving at one planet to land in the order they arrive, so that the result makes sense.
47. As a child, I want to win when the foe has no planets and no fleets left, so that the goal is clear.
48. As a child in the first level, I want to win by taking every planet when there's no foe, so that I can learn without pressure.
49. As a child, I want to lose when I have no planets and no fleets left, so that the rule is the same for both sides.
50. As a child who lost, I want one tap to try again, or to go back to the journey, so that a loss doesn't stop the fun.
51. As a child who won, I want the next level unlocked and a clear way to go to it, so that I keep going.

### The foe

52. As a young child, I want the early foe to be slow, so that I have time for three taps.
53. As a child getting better, I want the foe to get sharper level by level, so that the game keeps up with me.
54. As a child, I want a foe that punishes emptying my planets, so that keeping some ships at home matters.
55. As a child in the late levels, I want a foe that reinforces planets under threat and sends just enough, so that I have to judge closely too.
56. As a child, I want the foe to follow the same cut as me, so that it plays by the same rules.

### Pace and pausing

57. As a child, I want a pause button, so that I can stop when someone calls me.
58. As a child, I want the game to pause itself when I switch away, so that I don't come back to find I've lost.
59. As a child coming back, I want to see the pause screen rather than being dropped into play, so that I'm ready before it starts.
60. As a child, I want fleets to fly and planets to grow at the same speed in every level, so that what I learned in one level still holds in the next.

### Learning the controls

61. As a child in the first level, I want an animated hand to show me select, pick and send, so that I learn without words.
62. As a child, I want each hint to disappear once I've done that step, and never come back, so that it doesn't get in the way.
63. As a child on a phone, I want the hand to show count-up picking the first time I play there, so that I learn the phone controls too.

### The levels

64. As a child, I want level 1 to use halves with no foe and three neutrals to take, so that I learn to send.
65. As a child, I want level 2 to bring in a slow foe, so that I meet an opponent gently.
66. As a child, I want level 3 to bring in quarters with two targets in reach, so that I learn to split my ships.
67. As a child, I want level 4 to add the fraction to the readout, so that I see quarters written down.
68. As a child, I want level 5 to bring in thirds, so that I find out not everything halves.
69. As a child, I want level 6 to bring in eighths, so that I can make finer picks.
70. As a child, I want level 7 to add the percent, so that I meet percentages.
71. As a child, I want level 8 to bring a foe that reinforces and sends just enough, so that I have to judge closely.
72. As a child, I want level 9 to be a bigger map against the toughest foe, so that finishing the journey means something.

### The sandbox

73. As a child who finished level 9, I want the sandbox unlocked, so that I can keep playing.
74. As a child, I want sandbox maps generated fresh each game, so that every game is new.
75. As a child, I want sandbox maps to be fair (the foe's side mirrors mine), so that I lose because of my play, not the map.
76. As a child, I want to choose the cut, readout, foe strength and map size, so that I can play the way I like.
77. As a child, I want a challenge to win three in a row against the toughest foe, so that I have something big to aim for.
78. As a child, I want to see my streak in the sandbox, so that I know how close I am.
79. As a child who meets the challenge, I want a theme unlocked, so that I'm rewarded with something I can see.

### Themes

80. As a child, I want a theme picker on the journey, so that I can change how the game looks.
81. As a child, I want to start with Deep space, Solar system and Pencil, with Deep space as the default, so that I have choices from the start.
82. As a child, I want Chalkboard to unlock after level 3, so that playing earns me something new.
83. As a child, I want locked themes shown greyed out with an icon for how to unlock them, so that I know what to aim for without reading.
84. As a child, I want a theme to change the whole game (board, fleets, journey, menus, ship icon and sounds), so that each one feels like its own world.
85. As a child, I want my chosen theme remembered, so that it's still there next time.
86. As a photosensitive child, I want hand-drawn themes to keep their lines still rather than re-scribbling every frame, so that the screen doesn't flicker.
87. As a child who prefers less motion, I want every theme to follow reduced motion (no shake, quiet capture fills), so that the game is comfortable.

### Sound

88. As a child, I want a sound when I send, when my fleet lands and when a planet changes owner, so that the game feels alive.
89. As a child, I want each theme to have its own sounds, so that a pencil theme sounds like pencil.
90. As a parent, I want a mute toggle on the board and the journey that's remembered, so that I can keep things quiet.

### The estate

91. As Ed, I want Fleet to be a stateless app on its own subdomain like the others, so that it fits the estate and costs nothing to run.
92. As Ed, I want a Fleet card on the hub, so that the family can find it.
93. As a future agent, I want Fleet's glossary in the app, so that I use the same words as the spec and code.

## Implementation Decisions

### App shape

- New app **Fleet**, copied from the stateless starter, at the `fleet` subdomain. SPA with tRPC only for the starter's health surface. No database, no handlers beyond the starter's, shallow health check (ADR 0008).
- The usual adding-an-app touchpoints: the next free row in the port registry (dev and CT ports), Fly config, the deploy job copied from boop's, a compose service, estate gate on and added to the estate app list. Applying any of it to real infra (Fly app, Cloudflare, cert, first deploy) is human-gated and goes to Ed with the go-live runbook.
- The glossary moves into the app as its `CONTEXT.md` in the first ticket, and the context map gets a Fleet line.
- Drawn on a single 2D canvas for the board and journey. Menus (pause, result, sandbox settings, theme picker) are DOM, styled from the active theme's tokens.

### The game core (pure, no DOM)

- A deterministic simulation in **map units**, independent of screen size. It moves in fixed time steps and takes a seeded random source. Rendering scales map units to the screen, so fleet speed and growth feel the same on phone and tablet.
- State: planets (position, size, owner of you/foe/neutral, ships as a fractional count), fleets (from, to, owner, ships, progress) and the level's cut and readout form.
- Owned planets grow at a rate proportional to size until they reach capacity (also proportional to size). Arrivals may push ships above capacity; growth pauses while at or above it, and nothing is ever removed. Neutrals never grow.
- **Shown ships** are the internal count rounded down. A send of a pick k/n removes `round(k/n × shown ships)` from the planet. Picking the whole pie sends all shown ships and leaves the planet with 0, still yours. A send worth 0 ships is refused.
- Combat is plain subtraction. From the prototype:

  ```ts
  // arrival: own planet reinforces; otherwise subtract, flip only below zero
  if (p.owner === fleet.owner) { p.ships += n; return }
  p.ships -= n
  if (p.ships < 0) { p.owner = fleet.owner; p.ships = -p.ships }
  ```

- Fleets fly straight at constant speed in map units, never collide, can't be redirected, and arrive in arrival order within a step.
- Outcome: **won** when the foe has no planets and no fleets (or, in a level with no foe, when you own every planet); **lost** when you have no planets and no fleets.
- Interface, roughly: create a game from a level or a generated map plus a seed; `step(dt)`; `send(from, to, pick)` returning sent or refused; queries for planets, fleets, the pick's value in ships, and the outcome. The foe acts inside `step`.

### The foe

- A rule-based brain inside the core, configured per level by **foe settings**: think interval (with jitter from the seeded source), the fewest ships to act, share to send, targeting (nearest, weakest, or takeable), and whether it reinforces planets under threat. No search or lookahead.
- It only sends picks its level's cut allows. A "just enough" foe chooses the smallest allowed k/n that takes the target. A simple foe sends its configured share, rounded to the nearest allowed pick.
- Foe fleets show a ship count only, like every fleet.

### Picking

- A pure **pick controller** turns taps into game actions and holds the selected planet and the pick. It has two modes:
  - **Toggle picking**: tap own planet → select; tap the selected planet's slice → toggle it; tap another planet with a non-empty pick → send there; tap another own planet with an empty pick → switch selection; tap empty space → deselect.
  - **Count-up picking**: first tap on own planet → select and pick 1 slice; further taps on it → add a slice clockwise from the top; a tap past the whole → empty pick, still selected; tap another planet → send if the pick is non-empty, otherwise switch (own) or ignore; tap empty space → deselect.
- After a send, the pick clears and the planet stays selected. If a selected planet is captured, selection and pick clear.
- The mode is chosen by layout: count-up when the viewport's short side is under 600 CSS px, toggle otherwise. It's rechecked on resize and rotate.
- Hit testing (from the prototype): a planet is hit within `max(1.25 × radius, radius + 16px)`, the nearest wins, and the selected planet draws and hits at 1.35× its radius.

### Layout

- Maps are authored landscape in normalised coordinates. In portrait they're rotated a quarter turn, as in the prototype, with padding for the readout and controls.

### Readout

- Three forms by level: ships; fraction and ships; fraction, percent and ships. The fraction is the unsimplified k/n of the cut. The percent is rounded to a whole number. Ships always show as a number beside the theme's ship icon.
- It shows next to the selected planet and updates live as the planet grows. A refused send shakes it, or flashes its colour under reduced motion.

### Levels and the journey

- Nine levels as data: layout (planets with normalised position, size, owner, starting ships or garrison), cut, readout form, foe settings (none for level 1), and which hints run. The ladder:

  | # | Cut | Readout | New thing |
  |---|---|---|---|
  | 1 | halves | ships | no foe, take 3 neutrals |
  | 2 | halves | ships | a slow foe |
  | 3 | quarters | ships | quarters, two targets in reach |
  | 4 | quarters | fraction · ships | fraction readout |
  | 5 | thirds | fraction · ships | thirds |
  | 6 | eighths | fraction · ships | eighths |
  | 7 | eighths | fraction · % · ships | percent readout |
  | 8 | eighths | full | foe reinforces and sends just enough |
  | 9 | eighths | full | bigger map, toughest foe |

- The journey is a single path: level n+1 unlocks when level n is won, finished levels can be replayed, and the sandbox is the last stop (unlocked by winning level 9). Each theme draws and names the journey.
- The result screen offers retry and back to the journey on a loss, and next level and back to the journey on a win.

### Sandbox

- A **map generator** in the core: given a size (small, medium, large) and a seed, it places home planets and half the others for you, mirrors them for the foe, and adds neutrals around the middle. The result is fair by construction.
- Settings: cut, readout form, foe strength (a few presets of foe settings, with the toughest equal to level 9's) and map size. They're remembered.
- **Challenge**: win 3 sandbox games in a row with the toughest foe. A loss or a quit against the toughest foe resets the streak. Games against weaker foes neither count nor reset. The streak is shown in the sandbox. Meeting it unlocks the challenge theme.

### Themes (ADR 0114)

- A **theme** is a fixed package:
  - a draw interface for the board (background, planet with its slices and pick, owner outlines, fleets, selection, hints) and the journey
  - DOM tokens for menus
  - the ship icon
  - three sounds (launch, arrival, capture)
  - a reduced-motion behaviour
  - a world label for the journey's name
  - an unlock rule (start, level n won, or challenge met)

  The rules and shared screens never name a thing the player sees.
- **Foundation epic themes:** Deep space (start, the default), Solar system (start), Pencil (start), Chalkboard (level 3). The registry and unlock rules also carry the themes epic's Neon (level 6), Islands (level 9) and Crayon (challenge), so they're defined but not built. A theme that isn't built never appears in the picker.
- Hand-drawn wobble comes from a stable per-shape seed, never re-randomised each frame.
- The theme picker is a button on the journey. Locked themes are greyed out with an unlock icon (a level number or the challenge mark).

### Progress and settings storage

- Browser storage only. It holds finished levels, sandbox unlocked, sandbox settings, challenge streak, unlocked themes, chosen theme, mute, and which hints have been completed.
- It's keyed by the signed-in player where there is one, with one shared key when signed out, and it follows a player change while open. Espy's and silt's player handling are the pattern.
- Storage that fails or is refused never stops play: the game runs with defaults.

### Pace, pause and sound

- Fleet speed and growth rate are constants. Only foe settings vary by level.
- Pause button on the board. The page becoming hidden pauses the game, and returning shows the pause screen.
- Sounds play through Web Audio, unlocked on the first tap: launch on your send, arrival when your fleet lands, capture when any planet changes owner. Sound starts on. The mute toggle sits on the board and the journey.

### Hints

- An animated hand runs in level 1 (select, pick, send), and on the first level played in count-up picking (select and count up, send). Each step's hint stops when that step is done once, and is remembered so it never returns.

### Hub

- A Fleet card on the hub ships as its own PR to main, outside the epic branch.

## Testing Decisions

- **What makes a good test:** it asserts what a player or a caller can observe (owners, ship counts, the pick's value, the outcome, what's unlocked, what's shown) and never internals such as private fields, frame timing or how a theme draws. Follow the pragmatic split: unit tests for the core and the pure modules, iwft for state through the UI, and no duplicating one in the other.
- **Seam 1: the game core (vitest, pure).** Fixed steps and a seeded source make every assertion exact, for example "after 3.0 s planet B is yours with 4 ships". It covers:
  - growth, capacity and arrivals above capacity
  - rounding of shown ships and sends, the whole-pie send and the zero-ship refusal
  - combat, the zero tie and arrival order
  - won and lost, including the no-foe level
  - the foe obeying the cut and each targeting rule
  - generator fairness (mirrored, deterministic per seed)
  - every level's data being valid

  The pick controller and layout mode choice are pure and tested here too, as tap tables per mode. Prior art: silt's simulation tests beside its sim modules.
- **Seam 2: the whole app (iwft).** Real pointer and touch taps on the canvas through a Fleet page object; Playwright's fake clock moves time forward; a read-only test hook on the canvas reports planet owners and ships, the selection, the pick and the outcome; levels start with a fixed seed; browser storage is real. It covers:
  - toggle picking on a tablet viewport and count-up picking on a phone viewport, including rotation
  - the journey's locks, lighting and replay
  - win and loss flows
  - sandbox unlock, settings, streak and challenge unlock
  - the theme picker, locks and remembered choice
  - pause and auto-pause on hide, mute
  - hints appearing and retiring
  - per-player progress and storage failure

  Prior art: silt's page object (canvas test hook, `dispatchEvent` taps, touch taps, mobile viewport) and armoury's potion shop for the fake clock.
- **Seam 3: the theme rules (vitest, one test over every built theme).** Distinct outline styles for the three owners, enough contrast between slice lines and planet fill, a ship icon, three sounds and a reduced-motion behaviour present.
- **By eye, not automated:** each theme's look and the eighths on a small planet, from real-GPU screenshots judged by a fresh reviewer. Prior art: armoury's GPU screenshot script (ANGLE Metal, never SwiftShader). Ed checks taps on a real tablet and phone.

## Out of Scope

- Neon, Islands and Crayon themes (the themes epic straight after), and Pixel (a future idea).
- Multiplayer of any kind, accounts, leaderboards, scores or stars.
- Music.
- More sandbox settings or challenges than the ones above. No cut-by-planet-size.
- Level goals other than defeating the foe (hold planets, survive).
- Fuel, routes, kill percentages, ship-dependent growth or any hidden loss.
- A second foe.
- Slow motion while selecting, and a game speed setting.
- A play-test slice before the full build (Ed's call).
- Running any infra command. Go-live is handed to Ed.

## Further Notes

- **Riskiest assumption, untested by choice:** that kids reach for finer picks because they help them win. The levels lean on foe pressure, capacity and several targets in reach to make that true. Watch for it in Ed's first play with the kids.
- **"Fleet" is both the app and a glossary term.** The app is capitalised; inside the app a lowercase "fleet" always means ships in flight.
- **Decided while writing the spec** (not grilled, cheap to change): ships above capacity stay and only pause growth; the streak's reset rules; the percent rounded to a whole number; which events make which sound; the pick clearing after a send while the planet stays selected.
- The pitch with the full reasoning and dead ends, and the send-gesture prototype, are local to the `konquest-clone` worktree (gitignored). The prototype also lives on the local branch `prototype/konquest-fleet-gesture`, never to be merged.
- Parallel epics have collided on ADR numbers before. Check that 0114 is still free when this merges.
