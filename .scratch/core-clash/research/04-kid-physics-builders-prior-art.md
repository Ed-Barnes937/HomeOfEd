# Kid-friendly physics builders: prior art and age 5 to 8 guidance

Ticket: `.scratch/core-clash/issues/04-kid-physics-builders-prior-art.md`
Researched: 2026-12-10. Evidence tags: **[P]** primary (official doc, manual, paper, vendor or developer writing), **[S]** secondary (wiki, review, fan guide, news), **[U]** could not verify beyond a search snippet.

## Summary

- No product found combines all of: a build-then-watch physics toy, a six-year-old audience, mirror or linked-twin editing, and a pre-run "this cannot work" check. Prior art is strong on single pieces and thin on the combination. Linked-twin editing (move, turn, resize or delete one and the twin follows) has no precedent I could find.
- The strongest, best-evidenced pattern is **two ways to do every placement: tap a tray item then tap the arena, and drag**. Nielsen Norman Group, Sesame Workshop, a LEGO/StoryToys app, an 8 to 9 year old tablet study and WCAG 2.2 all point this way. Drag alone is the weak option on trackpads and with young fingers.
- Mario Maker is the best model for the **iteration loop**: one toggle between Trial Play and editing, an icon-only Undo dog, an Eraser tool, and a long-press Reset Rocket for "clear all".
- ScratchJr is the best-documented **ages 5 to 7 editor**. Its lessons: icon labels, large targets, every action has a visible result, and **deleting must be neither accidental nor hard to find** (it first made character deletion hard on purpose, then simplified it because children kept asking for help).
- Marbles on Stream's builder is the best model for **validation gating**: a test race cannot start without exactly one start and one end piece, and upload requires at least one marble to finish. It is a 3D, mouse and keyboard tool for older players, so only the logic transfers.
- Guidance numbers: NN/g says at least 2 cm by 2 cm targets for young children (adults: 1 cm). Apple's default is 44 pt, minimum 28 pt. Both are well above the prototype's on-canvas sizes.
- Biggest evidence gaps: almost all child touch research covers ages 2 to 6 or 7 to 17, not 5 to 8 specifically; nothing found on children using mirror or symmetry tools in a builder; nothing found on touch placement previews for children.

## Scope caveats

- Sesame Workshop's guidance is for **preschoolers** (2012). Treat it as a floor of caution for 6 to 8, not a measurement of that age.
- NN/g's age bands are 3 to 5, 6 to 8, 9 to 12. I could not confirm the retrieved article's date.
- Several product details come from fan guides or wikis and may predate the current version. Each is tagged.

## Products

### Super Mario Maker (Nintendo, Wii U 2015, 3DS)
- Build by touching: select from a palette, touch the screen to place; icon-only controls. Palette can be rearranged ("Customise"). [P] Nintendo EU manual: https://microsite.nintendo-europe.com/super-mario-maker-manual/enGB/page_01.html and https://microsite.nintendo-europe.com/super-mario-maker-manual/enGB/page_02.html
- **Undo dog**: an icon; each tap undoes the last action (from Mario Paint). [P] 3DS manual wording quoted via https://www.mariowiki.com/Undodog [S]. Whether undo is multi-step is not stated on that page.
- **Eraser** is a tool mode: tap the icon, touch an element to remove it, tap the icon again to put it away. [P] manual page_01.
- **Reset Rocket**: touch and hold to erase everything. A deliberate long-press for a destructive clear. [P] manual page_01.
- **Trial Play**: one touch plays the course, one touch returns to editing; it also returns automatically on clear or on losing a life. "Mario's Trail" can then show a ghost trail of his recent movement to help placement. [P] manual page_01 and page_02.
- Multi-select by holding a shoulder button and dragging a box, then moving the group. Copy by holding a button while moving. [P] page_02. (Button-chorded, so not a model for touch-only.)
- **Clear-check**: "Before you can upload a course, you'll have to prove that you can clear it." [P] https://microsite.nintendo-europe.com/super-mario-maker-manual/enGB/page_05.html
- Design intent: the team "worked hard to reduce the number of buttons as much as possible" so more people would start making. [P/S] Nintendo Life interview: https://www.nintendolife.com/news/2015/09/interview_yosuke_oshino_on_the_origins_and_evolution_of_super_mario_maker . Spots where other players failed are marked with an "X" on the course (same interview).
- Not found: a mirror tool; multi-step undo confirmation; any age targeting (it is a general-audience game).

### Marbles on Stream track builder (Pixel by Pixel Studios)
Source for detail is a long community guide (secondary, written around Season 15, roughly 2019-2020, so may be stale): https://steamcommunity.com/sharedfiles/filedetails/?id=1910444994 . Store page confirms a Map Builder exists and that maps can be shared: https://store.steampowered.com/app/1170970/Marbles_on_Stream/ [P].
- 3D, mouse and keyboard. Drag a piece from a category menu into the scene. Pieces **snap** by dragging a blue connector ball to a pink one (start to end only). [S]
- Selecting a piece shows a button strip: Copy, Move gizmo, local/global toggle, Rotate gizmo, Reset orientation, Delete. Drag a coloured arrow to move or rotate. [S]
- **Grid snapping** is a slider with fixed values (5, 10, 45 per the guide) or off; selected pieces show editable position and rotation numbers. **Edit history** is a list that supports undo and redo; an object list lets you select without clicking in the scene. [S]
- Obstacles must be parented to a track piece, so they move with it. [S]
- **Test loop**: "Drop Marble" (drop test marbles anywhere, key 3 toggles back to building) and "Test to Upload" (full race with 1 to 1000 marbles, slow motion key, Edit button to go back). [S]
- **Validation**: Test to Upload needs "exactly 1 start piece and 1 finish piece". Upload requires another test race in which at least one marble finishes. Track names are chosen as 3 words from a fixed list "to prevent people from naming their uploaded tracks anything inappropriate". [S]
- Piece and obstacle counters are shown at the top (limits 200/50 free, 300/100 paid). [S]
- No mirror, symmetry or flip tool is mentioned anywhere in the guide. [S]

### ScratchJr (Tufts DevTech / MIT Media Lab, ages 5 to 7)
Primary papers: IDC 2013 https://sites.bc.edu/devtech/wp-content/uploads/sites/181/2018/02/scratchjr_idc_2013.pdf and Blake-West and Bers 2023 https://sites.bc.edu/devtech/wp-content/uploads/sites/181/2023/07/ScratchJr-design-in-practice-Low-fl_2023_International-Journal-of-Child-Com.pdf [P].
- "Elements of the interface are large enough to facilitate targeting blocks and buttons with a mouse-pointer on a computer or with a fingertip on a tablet." Labels are primarily icon-based; any text is child-created or revealed by the user, and then tied to the icon. One third fewer blocks than Scratch, no complex menus, minimal mouse movement and scrolling. (2013 paper, section 5)
- The authors cite hand-eye coordination and fine motor control for "click and drag small elements" as a barrier for this age. (2013, section 2)
- Blocks run when tapped once they are in the scripting area, and Green Flag and Stop buttons run the whole thing. All action blocks take visible time and highlight as they run. This supports **tinkering with instant visible results**.
- A grid overlay gives a countable unit and can be toggled off. (2013)
- **Deleting**: "Deleting unwanted characters (this was purposely made difficult at the time to avoid accidental deletions)" was listed among things children found hard, and "an overly complex pathway for deleting a character was simplified after many children frequently asked for help to remember it." (2013, sections 4 and 5.4)
- Printed ScratchJr Cards support independent work. (2013)
- Entry friction: in a 1,600 student assessment, only 51% of all children, and 32% of kindergartners, could open the app and start a new project. Authors suggest a short animated tutorial and a more prominent "new project" button. (2023, section 5)

### Toca Boca (Toca Builders, Toca Life World)
- Toca Builders: the team "avoided Photoshop-esque menus or abstract icons". Each build action belongs to a character (hammer builds horizontally, jumper builds vertically, and so on). No goals or scores. Pre-built worlds appear randomly as "a playground, a starting point, or a source of surprise". Source: Bjorn Jeffery, Joan Ganz Cooney Center, 2013 [P, developer essay]: https://joanganzcooneycenter.org/?p=10255
- Toca Life World: objects are moved and tapped to toggle or trigger; "open-ended and free of rules". The parent page does not mention rotating or resizing. [P] https://tocaboca.com/for-parents/toca-life-world/
- Not found: any Toca source on rotate, resize, delete or undo gestures. Toca has no failure state to report, which is the opposite pole from Core Clash.

### Algodoo (Algoryx)
- Official site: "Build and explore by click and drag, tilt and shake", free sandbox, iPad version exists. [P] https://www.algodoo.com/
- Tools per Wikipedia [S]: Move (for paused scenes), Drag (applies force while running), Rotate, Scale, Brush, Erase, Knife, toolbars you can move, undo/redo in a toolbar, play/pause in simulation controls, a drop-down object menu with mirroring options. https://en.wikipedia.org/wiki/Algodoo
- Design lesson, inferred: the build-versus-watch split is handled by a tool choice (Move versus Drag) plus play/pause, which suits older users and is more modal than a six-year-old needs.
- Not verified: age rating; usability studies with young children (research found is on teachers and teens); whether mirror is a tool or an object menu action.

### The Incredible Machine and Contraption Maker
- Contraption Maker (spiritual successor, original team members) has 200+ puzzles, 1,000+ workshop puzzles, a Maker Lab, Family Friendly tag. [P store page] https://store.steampowered.com/app/241240/Contraption_Maker/ . Store page says nothing on drag controls, tutorial or validation.
- **Most useful finding is Inkpen, Booth and Klawe (UBC, 1996)** [P], which reports an earlier study in which girls using a **point-and-click** version of The Incredible Machine "were able to solve significantly more puzzles and were more motivated to play" than girls using a drag-and-drop version. Children struggled to place an elastic band between two objects. In the follow-up (68 children, ages **9 to 13**, mouse, Science World BC), point-and-click was faster (about 65 ms per move, or about 250 ms including error recovery), and drag-and-drop errors cost +154% time versus +47%. If you miss when dropping in point-and-click, "the object stays attached to the cursor, ready for a second try". 37% of those preferring click said holding the button made hand or finger tired. https://www.cs.ubc.ca/sites/default/files/tr/1996/TR-96-20_0.pdf
- Caveats: mouse not touch, age 9 and up, 1996 hardware.

### Marble-run apps and web toys (thin evidence)
- Labo Marble Race (iOS, "Made for Ages 6 to 8" in listing): 40+ tutorials to follow step by step or build own, big parts library, sharing. Listing does not describe controls; reviews mention being unable to rotate a block and overlapping gears stalling [S]. https://apps.apple.com/us/app/id6443614623
- Marble Genius companion app: 12+ step-by-step picture projects. Murmeli, Marble Run 2D, IncrediMarble: store listings only, no control detail. [S]
- A browser marble run (dinogame.gg) [S, low confidence, unknown provenance]: drag from tray to a snapping pegboard or tap tray piece then tap board; tap a placed piece to flip it; drag it off the board to remove; Stop/Edit keeps the track so you fix only the failing part; 20 puzzles with 3 stars. https://dinogame.gg/games/marble-run-game/ . No undo described. Useful only as an example of the tap-tap plus drag pairing and "tap to flip".
- No mirror tool found in any marble builder.

### LEGO Bluey app by StoryToys (ages 2+ and 4+)
Developer write-up [P]: https://unity.com/en/blog/tailoring-digital-play-by-age-how-storytoys-built-the-lego-bluey-app
- **Tap to pick up, tap to place** is the starting method; "children gradually discover they can drag". One touch wrapper so a taught gesture works identically in every activity.
- Firm no-text rule; no glowing prompts or full guidance, only subtle wobbles and animation to show what is interactive.
- Four-year-olds rotate and stack freely in 3D with tight peg and hole snapping "to prevent chaos".
- LEGO Builder and PBS Kids builder games: I found nothing usable. The PBS Kids engineering page listing (Marble Run, Toy Maker) could not be fetched.

### Brawl Stars Map Maker (Supercell)
- Fan wiki [S]: five **placement modes**: single, mirror horizontal, mirror vertical, mirror diagonal, mirror all. Some fixed objects cannot be moved and items cannot be placed near them. Publishing is gated by earlier map ratings. https://brawlstars.fandom.com/wiki/Competition_Winner (page fetch failed; claim is from search result text) [U]. Undo behaviour not verified. Audience is 9+, not kids 6.
- Relevance: mirror as a **mode chosen before placing**, not a separate duplicate action.

### Tux Paint (symmetry in a kids' drawing tool)
- Official docs: Symmetry Left/Right and Up/Down tools paint "with reflective symmetry" across the image centre; Kaleidoscope draws in four places at once. Symmetry is a selectable tool among the "Magic" tools, not a hidden setting. [P] https://tuxpaint.org/docs/en/magic-docs/html/symmetry_left_right.html
- Relevance: mirrored strokes are a child-friendly mental model. It does not cover per-object linked edits.

### Crayon Physics Deluxe, PBS Kids, Sago-style builders
Searched; only design-intent quotes found (reward inventiveness over one correct answer). No interface detail verified. Not included in the table.

## Patterns by product

"-" means no evidence found, not that the feature is absent.

| Interaction | Mario Maker | Marbles on Stream builder [S] | ScratchJr [P] | Toca Builders / Life World | Algodoo [S] | LEGO Bluey app [P] | Brawl Stars [S/U] |
|---|---|---|---|---|---|---|---|
| Place | Select palette icon, touch to place | Drag from category menu; snap points | Drag block from palette; tap to run | Character tools, no palette | Pick tool, draw or drag | Tap brick, tap target; drag discovered | Pick tile, place (modes) |
| Move | Multi-select then drag | Move gizmo arrows; numeric fields | Drag | Move characters and objects | Move tool (paused) / Drag tool (running) | Drag | - |
| Turn | - | Rotate gizmo; reset button | - | - | Rotate tool | Free rotate in 3D mode | - |
| Resize | Hold G icon and slide to set course length (not parts) | Piece properties (shape, speed, variant) | - | - | Scale tool, modifier keys | - | - |
| Delete | Eraser tool mode; Reset Rocket (long press) | Delete button and key; object list | Deliberately hard at first, then simplified | Hammer character removes blocks | Erase tool | - | - |
| Mirror | - | - | - | - | Object menu option (Wikipedia) | - | Five placement modes |
| Undo | Undo dog icon | Edit history list, Ctrl+Z | - | - | Toolbar undo/redo | - | - |
| Snap | Tile grid | Slider, connector balls | Optional 20 x 15 grid overlay | - | Optional grid | Peg and hole snapping | Tile grid |
| Starter | Sample courses, Coursebot | Free tier, community tracks | Cards, curriculum | Random pre-built worlds | Official tutorial videos | Per-age activity packs | - |
| Build to run | One-touch Trial Play and back; auto-return | Drop Marble toggle (key 3); Test to Upload | Green flag, Stop; tap block | Always live | Play/pause | - | - |
| "Cannot work" | Clear-check before upload; X marks where others died | 1 start + 1 end required; at least 1 finisher to upload | Nothing fails; each block shows its effect | No failure | - | No failure | Placement blocked near fixed objects |

## Research-backed guidance for ages 5 to 8

### Target size and motor control
- NN/g: children 6 to 8 have "Limited" fine motor skill and coordination; use "at least 2cm x 2cm touch targets for young children" (adults 1 cm); "Even for kids under 8 ... impose only limited motor-coordination demands." Two 7-year-olds could not hit a 5 mm close button without an Apple Pencil. https://www.nngroup.com/articles/children-ux-physical-development/ [P]. Note the 2 cm number is given for "young children" and I could not isolate a separate 6 to 8 figure.
- NN/g baseline for adults is 1 cm and "extra spacing doesn't fix undersized targets": https://www.nngroup.com/articles/touch-target-size/ [P]
- Apple HIG: iOS and iPadOS default control size 44 x 44 pt, minimum 28 x 28 pt (read from the HIG data file): https://developer.apple.com/design/human-interface-guidelines/accessibility [P]
- WCAG 2.2: 24 x 24 CSS px minimum (AA, with spacing exception); 44 x 44 CSS px at the enhanced level: https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html [P]. WCAG 2.2 SC 2.5.7 (AA) also requires a **single-pointer, non-drag alternative** to any drag action: https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html [P]
- Children miss more targets than adults and the smallest targets (0.125 in) are hardest: Anthony et al., ITS 2012, as summarised in the author's slides (49 children aged 7 to 17): https://www.slideshare.net/slideshow/research-overviewtalkuidigitalfutures20141107/42404625 [S]. A CHI 2016 replication (Woodward et al.) reports miss rate depends on age and target size, but I could not open the paper or confirm numbers [U].
- Google's kids guidance: "make touch targets big enough so kids still developing their motor skills can easily interact", "their hands, fingers, and wrists can land in places you might not expect": https://developers.google.com/building-for-kids/designing-engaging-apps [P]
- Arithmetic from the handoff brief (mine, not sourced): a 1200-unit arena shown about 1000 CSS px wide makes a 20-unit grid cell roughly 17 px and a 40-unit block roughly 33 px. CSS px are only nominally physical, so check on real devices, but on-canvas handles and tray icons will need their own 2 cm hit areas independent of snap size.

### Drag versus tap
- NN/g: for touch, emphasise swiping, tapping and dragging for under 9s, but "precise dragging can be hard"; make designs flexible by allowing both tap and drag. On desktop, under 9s find dragging, scrolling and small-target clicking hard; 8-year-olds switched to a mouse for dragging but preferred the trackpad otherwise. 6 to 8 year olds prefer touchscreens and trackpads. [P] (article above)
- Sesame Workshop (preschool, 50+ touch studies, 2012): tap is "most intuitive and foundational"; drag works but children "have difficulty with finger-on-screen continuity", so support partial completion; flick and fling: program both tap and drag; pinch to resize is difficult, reserve for non-essential actions; double tap makes children think the app is unresponsive; multi-touch is used unintentionally. https://joanganzcooneycenter.org/wp-content/uploads/2020/02/SesameWorkshop-2012.pdf [P]
- FittsFarm, Interact 2019 (28 children aged 8 and 9, tablet drag-and-drop): finger error rate 12.6% overall, 20.6% on small targets versus about 8% on large; authors recommend considering **select-and-tap** as an alternative to drag. https://www.yorku.ca/mack/interact2019.html [P]
- Inkpen et al. (above): click-click beat drag for ages 9 to 13 and in an Incredible Machine puzzle study. [P]
- Counterpoint not verified: a study of 70 five and six year olds on a touchscreen estimation task reportedly found a drag group more accurate than a tap group. I only saw a search snippet and the task is not building. [U]
- Vatavu et al. (IJHCS 2015, 89 children aged 3 to 6) found touch accuracy improves significantly across 3 to 6 and correlates with finger dexterity. https://raduvatavu.usv.ro/projects/ChildrenTouchInput [S summary]

### Reading load
- NN/g children's usability: reading is absent at youngest, tentative in young children, scanning in older; children skip long instruction paragraphs; they struggle to interpret error messages; recommend 14 pt for young children; children like animation and sound. https://www.nngroup.com/articles/childrens-websites-usability-issues/ [P]
- Sesame: assume children cannot read; give instructions verbally and visually with a visual highlight, not audio alone; consistent representational icons; put the specific instruction at the end of the sentence; keep essential audio short and interruptible on replay. [P]
- Google: "Avoid text-only buttons to support non-readers". [P]
- ScratchJr and LEGO Bluey both run icon-first; Bluey has a hard no-text rule. [P]

### Feedback and error tolerance
- Sesame: input should register **on touch rather than on lift**, because children tap too hard, too long or repeatedly until they see a response; sound effects confirm registration; require confirmation (check and X icons, colour coded) before a major consequence such as deleting; wrong answers get three scaffolded levels of encouragement and hint; time-out hint after 6 to 8 seconds idle in games; do not place active icons on the bottom screen edge because children rest wrists there. [P]
- Google: on errors give positive audio and visual feedback and "allow the kid to get back into the experience quickly"; use arrows, highlights or pulses rather than error text. [P]
- NN/g: children shrug off broken features and try a quick fix (refresh, back); if that fails they leave. [P]
- Sesame says "hot spots must be large and adequately isolated from one another". [P]

## Patterns worth prototyping

1. **Tap-to-arm, tap-to-place, plus drag.** Tapping a tray icon arms it; the next tap in the arena places it; dragging from the tray also works. Keep the armed tool until another is picked so a child can stamp several. A miss costs one tap, not a restart (Inkpen, FittsFarm, Bluey, NN/g, WCAG 2.5.7).
2. **Ghost preview that exists on touch.** Show the part under the finger on touch-down (offset above the fingertip so it is not hidden) and commit on lift or second tap. No source tested this with children, but Shift (Vogel and Baudisch, CHI 2007) shows an offset callout greatly reduces small-target error: https://projects.csail.mit.edu/hci-reading/papers/chi2007-vogel.pdf [P, adults]. Tension to test: Sesame says register on touch, while preview-then-commit registers on lift.
3. **Select a placed part, then an on-canvas handle strip** (turn, bigger, smaller, delete, copy) around it, each icon at least 2 cm, spaced apart. Modelled on Marbles on Stream's selection strip. Step buttons (turn 15 degrees, longer or shorter by one notch) avoid pinch and precise rotate-drag, which Sesame flags as hard.
4. **Mario Maker's undo trio:** a persistent icon-only Undo, an Eraser mode, and a long-press Clear all, with Clear all itself undoable (it already is in the prototype). A destructive confirm only where undo cannot cover it (Sesame).
5. **One-touch Run and one-touch Edit that keeps the build and returns automatically at the end of a match** (Mario Maker Trial Play; dinogame "Edit track keeps the board"). A ghost trail of where marbles went (Mario's Trail) is worth testing as the "why did it not work" explanation.
6. **Mirror as a mode, shown on canvas.** Tux Paint and Brawl Stars both present symmetry as a chosen mode. Draw the mirror line and show the twin as a dimmed ghost while placing. Chosen with an icon, not a label.
7. **Pre-run checks shown as pictures, not text.** Marbles on Stream and Mario Maker both gate on a successful test. Adapt: when Run is pressed on a build with a side that has no cup or no cannon, flash that missing part's icon in the tray and pulse the side of the arena (Google: arrows, highlights, pulses). Do not block Run; let the child watch it fail, then explain.
8. **Starter builds as playable seeds**, not lessons: random or chosen pre-built arenas (Toca Builders) plus a short picture-only guided first build. Entry friction is real (ScratchJr: 32% of kindergartners could not start a project unaided), so the first screen should put the first action in front of the child.
9. **Idle hint after 6 to 8 seconds** (Sesame game time-out) as a wobble or glow on the next useful tray icon, not a prompt (Bluey).
10. **Child-safe sharing name picker**: pick 3 pictures or words from a fixed list (Marbles on Stream).

## Patterns to avoid

- **Drag as the only path** to place, move or resize. (NN/g, Sesame, FittsFarm, WCAG 2.5.7.)
- **Pinch to resize** or any multi-touch for essential actions. (Sesame, Google.)
- **Double tap or long press as the only way to do common actions.** Long press is used by Mario Maker for the rare Reset only. (Sesame on double tap.)
- **Hover-dependent preview and tiny side-panel buttons**, as in the prototype.
- **Placing active icons along the bottom edge** of a tablet: Sesame found wrists rest there. This conflicts with the handoff brief's suggested bottom tray on narrow screens. Evidence is for preschoolers on tablets held in hands, so test with six to eight year olds, but consider a side tray in landscape.
- **Deletion that is either one stray tap or a hidden multi-step path.** ScratchJr tried the second and had to simplify.
- **Text error messages.** (NN/g, Sesame.)
- **Vertical scrolling for the part tray.** Sesame: vertical scrolling below the fold is hard; horizontal is more intuitive; all important elements visible on load. Nine parts should fit without scrolling.
- **Putting the build behind a failure gate.** Mario Maker's clear-check applies to uploading, not building. Gating Run on validity would stop the iteration loop a six-year-old needs.

## Open gaps

- No source tested **mirror or linked-twin editing** with children. "Move one, both move" has no precedent found. Unknown whether six-year-olds read the twin as the same object or as a copy.
- **No child-tested touch placement preview.** The offset-preview idea rests on adult research (Shift) and inference.
- Most child touch numbers are for ages **2 to 6** (Sesame, Vatavu) or **7 to 17** (Anthony slides) or **9 to 13** (Inkpen). Exact thresholds for 6 to 8 are not available; the 2 cm figure is NN/g's for "young children".
- Could not open the CHI 2016 (Woodward et al.) and ITS 2012 (Anthony et al.) papers; no miss-rate numbers by age and target size.
- Marbles on Stream builder updates since the guide (selection, duplication, undo and redo, snapping fixes, per Steam news) are unverified here.
- Toca Boca object manipulation (rotate, resize, delete), LEGO Builder app and PBS Kids builder games: nothing verifiable found.
- Mario Maker multi-step undo and exact clear-all confirmation behaviour not confirmed.
- No evidence on how children aged 6 to 8 handle **trackpads** for click-and-hold drag on a shared laptop beyond NN/g's one-line observation. Worth a small real-device test.
- Algodoo mirror is a Wikipedia mention only.
- No product found with a pre-run "this build cannot work" explanation aimed at young children.

## Sources

Primary
- Sesame Workshop, Best Practices: Designing Touch Tablet Experiences for Preschoolers (2012): https://joanganzcooneycenter.org/wp-content/uploads/2020/02/SesameWorkshop-2012.pdf
- NN/g, Children's UX: physical development: https://www.nngroup.com/articles/children-ux-physical-development/
- NN/g, Touch target size: https://www.nngroup.com/articles/touch-target-size/
- NN/g, Children's usability issues: https://www.nngroup.com/articles/childrens-websites-usability-issues/
- Google, Designing engaging apps for kids: https://developers.google.com/building-for-kids/designing-engaging-apps
- Apple HIG Accessibility (target sizes): https://developer.apple.com/design/human-interface-guidelines/accessibility
- W3C WCAG 2.2 target size and dragging movements: https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html , https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html
- ScratchJr papers (Tufts DevTech): 2013 https://sites.bc.edu/devtech/wp-content/uploads/sites/181/2018/02/scratchjr_idc_2013.pdf ; 2023 https://sites.bc.edu/devtech/wp-content/uploads/sites/181/2023/07/ScratchJr-design-in-practice-Low-fl_2023_International-Journal-of-Child-Com.pdf
- Inkpen, Booth, Klawe, Drag-and-Drop vs Point-and-Click (UBC TR-96-20): https://www.cs.ubc.ca/sites/default/files/tr/1996/TR-96-20_0.pdf
- FittsFarm, Interact 2019: https://www.yorku.ca/mack/interact2019.html
- Vogel and Baudisch, Shift (CHI 2007): https://projects.csail.mit.edu/hci-reading/papers/chi2007-vogel.pdf
- Nintendo Super Mario Maker manual (EU): https://microsite.nintendo-europe.com/super-mario-maker-manual/enGB/page_01.html (also page_02, page_05)
- Toca Builders developer essay: https://joanganzcooneycenter.org/?p=10255 ; Toca Life World: https://tocaboca.com/for-parents/toca-life-world/
- StoryToys / Unity, LEGO Bluey app: https://unity.com/en/blog/tailoring-digital-play-by-age-how-storytoys-built-the-lego-bluey-app
- Algodoo official: https://www.algodoo.com/
- Marbles on Stream store page: https://store.steampowered.com/app/1170970/Marbles_on_Stream/
- Contraption Maker store page: https://store.steampowered.com/app/241240/Contraption_Maker/
- Tux Paint docs: https://tuxpaint.org/docs/en/magic-docs/html/symmetry_left_right.html

Secondary
- Marbles on Stream Track Building Guide (community): https://steamcommunity.com/sharedfiles/filedetails/?id=1910444994
- Mario Wiki, Undodog: https://www.mariowiki.com/Undodog
- Nintendo Life interview with Yosuke Oshino: https://www.nintendolife.com/news/2015/09/interview_yosuke_oshino_on_the_origins_and_evolution_of_super_mario_maker
- Wikipedia, Algodoo: https://en.wikipedia.org/wiki/Algodoo
- Anthony slides (ITS 2012 summary): https://www.slideshare.net/slideshow/research-overviewtalkuidigitalfutures20141107/42404625
- Vatavu dataset page: https://raduvatavu.usv.ro/projects/ChildrenTouchInput
- Labo Marble Race listing: https://apps.apple.com/us/app/id6443614623
- dinogame.gg Marble Run (low confidence): https://dinogame.gg/games/marble-run-game/
- Brawl Stars fan wiki (via search result): https://brawlstars.fandom.com/wiki/Competition_Winner
