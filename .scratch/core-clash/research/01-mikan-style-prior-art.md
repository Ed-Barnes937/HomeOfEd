# 01 - MIKAN-style marble simulations: prior art

Researched 2026-12-10. All view counts and dates were read from live YouTube watch pages on that day and will drift.

## Summary

- MIKAN (`@mikan2d`, Japanese creator, channel started 2020-04-13) makes offline-rendered, non-interactive "marble battle" videos. Early work is in Algodoo (a 2D physics sandbox); from early 2022 some episodes are in Unity. The core of nearly every title is "Which will win, X or Y?" - the viewer picks a colour and watches.
- The family is bigger than core destruction. MIKAN's own playlists cover about 18 series. The ones that matter for an arena-battle engine are: **Core Destruction** (and its earlier name **Castle Destruction**), **Multiply or Release** (MIKAN, 2021-07-15, with an explicit credit to Carson Jay Marbles' **Territory Wars**), **score battles** (Gold Battle, Line Battle, Coin Game, Scale), **growth battles** (Growing Tree/Coral/Bush) and **defence battles** (Cannon Defense, Zombie Defense).
- Core destruction, as MIKAN's own description states it: "The side that destroys the opponent's core first wins." Everything else (how ammunition is earned, what armour surrounds the core, what weapons exist) varies per episode and is the "twist" of that numbered episode.
- Recurring across formats: two or more colour-coded sides, a chance-driven marble mechanism whose result feeds a per-side resource, an emitter of shots or units, a destructible objective, and a simple last-one-standing or first-core-down win rule. Format-specific: territory tile grids, gold and shop economies, scoring thresholds, unit spawners.
- Scale numbers (marbles and shots on screen at peak) **could not be verified** from any reachable source. Only proxies exist (grid sizes, team sizes, titles). See "Scale and pacing".
- Biggest finding for clearance: MIKAN already ships a **build-your-own** product, "Marble Race Creator" on Roblox, with a "Touch the Core First" mode shown in a 2026-05-17 video. Several commercial and free apps also already implement "Multiply or Release" (Marble Wars by Bouncy Marble, others). Our originality has to come from the build-and-run loop for kids, not from the mechanics being unique.

### Evidence quality - read this first

I cannot watch video. Everything below comes from: YouTube watch-page metadata (title, description, length, views, date), the channel's playlist listings, the Algodoo wiki on Fandom (read from an archive.org copy of 2026-03-19 because Fandom blocks direct fetches), creators' own video descriptions, itch.io and GitHub pages for fan recreations, and web-search snippets. I did not use the video content itself. MIKAN's content policy forbids using the videos "to train AI models or build datasets" ([content policy](https://mikan000.github.io/content-policy.html)), so I deliberately stayed with public metadata.

Blocked or unreachable: Fandom direct (HTTP 402), MetaFilter (HTTP 403 / bot challenge), Reddit (no useful hits), MIKAN's Discord and Gumroad data files, video comments. The auto-caption track for the target video exists but contained zero caption events (so there is no transcript; the video is probably music-only, unverified). I also tried YouTube's internal browse API for full playlist listings; the tool permission layer refused it, so I used the public playlist pages instead. The first 100 items of each playlist were readable; longer playlists may have a tail I did not see.

Marking convention below: **[D]** = from the creator's own description/title text, **[W]** = third-party wiki or write-up, **[C]** = code or README of a fan recreation, **[I]** = my inference.

## Catalogue of formats

### 1. Core Destruction (MIKAN) and its ancestor, Castle Destruction

**Lineage [D].**
- 2020-04-30: "Castle Destruction in Algodoo" - description: "Destroy the castle by Marble Cannon in Algodoo." ([video](https://www.youtube.com/watch?v=S8bXLZ3l-4s))
- 2020-06-26: "Castle Destruction 4 ... with 2 Upgrades" ([video](https://www.youtube.com/watch?v=kymx2_XuzxU)). Upgrades exist as an early twist.
- 2020-10-23: "Castle(Core) Destruction 16" - first description I found with the win rule: "The winner is the one who destroys the opponent's core." ([video](https://www.youtube.com/watch?v=CbJC8mF8mmU))
- 2021-05-11 onward: renamed "Core Destruction", numbered again from 3 ([video](https://www.youtube.com/watch?v=yqxmlKiPQq0)). The "Castle" numbering continued in parallel up to at least 22 (2021-11-13, 25.4M views, "Drop the Worm") ([video](https://www.youtube.com/watch?v=cYmxlJSdZeo)).
- 2022-02-27: "Core Destruction 15 in Unity" is the first Unity episode I found in the series ([video](https://www.youtube.com/watch?v=03_cJN1rGCI)). Later Unity numbers: #17 "The Selection" (2022-07-12), #22 "Monochrome vs Rainbow" (2023-07-19, 26.4M views), #24 (2024-06-09, 20.7M views).
- 2026-09-05: the example video, "Core Destruction - Crane Game", in Unity, 13m16s, about 3.0M views ([video](https://www.youtube.com/watch?v=E_Y_8DXCIRs)). Description is only the win rule plus credits. Tag keywords: "Core Destruction", "Unity", "Marble Race". An Algodoo "Core Destruction x Crane Game" also exists from 2021-08-05 (3.2M views) ([video](https://www.youtube.com/watch?v=pir7v8PKmS4)). **What the crane does in either is not stated anywhere I could read.**

**Rules, as far as sources state them.**
- Win: first side whose core is destroyed loses ([D], E_Y_8DXCIRs, CbJC8mF8mmU, and "Core Destruction x Pinball": "the side that destroys the opponent's core wins" ([video](https://www.youtube.com/watch?v=8fjm2ZoClPI))).
- Sides: usually Red vs Blue. Also team and tournament variants: "Team Core Destruction" with four marble colours per side (2021-06-15, 8.5M views) ([video](https://www.youtube.com/watch?v=72PtoxA6LQQ)); "Team Tournament Core Destruction" with 32 named marble skins listed ([video](https://www.youtube.com/watch?v=5Ntm03n4V9o)); 2v2 teams in "Space Battle" ("[Orange and Red] or [Cyan and Blue]") ([video](https://www.youtube.com/watch?v=fRBK76eP5Ek)); "Attacker vs Defender" with five marbles each ([video](https://www.youtube.com/watch?v=78DQlE3V3jI)).
- Parts and mechanics named in descriptions and titles [D]: cannons; blocks "around the core" that can be destroyed and repaired; core; weapon types (see below); marbles with mass tiers ("Normal Marble: 1x Mass / Bright 2x / Very Bright 4x" in Castle Destruction 19 ([video](https://www.youtube.com/watch?v=ChCEkXZvok8)) and "Dark marble is twice as heavy as light marble" in Castle Destruction 15 "Block Recycle" ([video](https://www.youtube.com/watch?v=ZvtNZJz81sQ))); lives ("First one to defeat three times wins", Castle Destruction 19 "Revivable Castle").
- Weapon and economy list from the one description that spells it out, "Core Destruction x Gold Battle" (2021-09-07, 10.2M views) ([video](https://www.youtube.com/watch?v=hp2ODpUJ_uw)): NormalShot $10, Bomb $50, SpreadShot $300, Repair $700 ("can repair the blocks around the core"), Flame $1000 ("can destroy the core and the blocks around the core"). Gold comes from the Gold Battle half (Worker $100 carries 1 small gold per trip; StrongWorker $200 carries 2 small or 1 large; WorkerKiller $500 kills enemy workers). So in that episode **marbles' side earns money, money buys shots**, which is the closest MIKAN analogue to "marbles earn shots".
- Viewer-participation version, "Viewer Participation Core Destruction (improved)" (2022-05-08, a livestream) ([video](https://www.youtube.com/watch?v=-RaPAKEqH9k)): viewers type 1-5 in chat to spawn a marble that acts as a cannonball of the matching kind: 1 Normal Shot, 2 Bomb, 3 Gatling, 4 Laser, 5 Nuclear Bomb, 6 Repair (Super Chat). Damage dealt and blocks repaired add to a score; accumulating score unlocks new attacks; slow mode throttles chat. This is the only place in my sources where marbles *are* the shots rather than feeding a counter.

**Episode twists (titles only [D]; mechanics behind them unverified):** Create and Destroy (11), Ammo Mixer Cannon (12), Add Status (13), Space Battle (14), Status Accumulation Cannon, Shock Absorbing Structure (Castle 20), Density Roulette (Castle 13), Day and Night (Castle 18), Block Recycle (Castle 15), Laser Cutter (Castle 11), Worm Shot (Castle 21), Escalating Revenge, Causal Loop (20m10s), Pinball crossover, Crane Game, "Get the Core" (4 colours fight for a single centre core, 2024-09-22) ([video](https://www.youtube.com/watch?v=26kP4BoILHo)). The descriptions never state these twists, so I do not know the rules.

### 2. Multiply or Release (MoR)

- Origin: MIKAN, "Multiply or Release - Marble Race in Algodoo", 2021-07-15, 11.4M views; its description says it is "partly inspired by @CarsonJay's Territory Wars" ([video](https://www.youtube.com/watch?v=wMdEYy4mc3o)). The Algodoo wiki gives the same origin and date ([W](https://algodoo.fandom.com/wiki/Multiply_or_Release), read via archive copy). Physion's blog also credits MIKAN with 2021 ([W](https://physion.net/blog/multiply-or-release-in-physion)).
- Rules, from an ongoing Unity series (Lost Marbles 3D) that describes the format in its own words [D]: "Each player's marbles can enter either the Multiply trigger, which doubles their current number, or Release, which launches a number of shots equal to their current number and resets it to 1. The last player standing wins." ([MoR 12](https://www.youtube.com/watch?v=4y38ouPMUwI), [MoR 73, posted 2026-12-06](https://www.youtube.com/watch?v=sDfTiQ4mEKk))
- Algodoo wiki [W]: game starts at 1 point; choose Multiply or Release "randomly"; MIKAN's first video had one marble per base and two basic pads where the x2 pad is smaller than the release ("R") pad. The wiki's rules section is marked "not yet completed".
- Battlefield: a territory grid; shots convert enemy tiles to the shooter's colour ([W] Physion: "Bullets fire continuously across a battlefield grid and convert enemy cells"; [C] fan README below). Four sides is common (Red, Yellow, Lime, Blue).
- Known variants [W] ([wiki](https://algodoo.fandom.com/wiki/Multiply_or_Release)): Wheel of Luck; Don't touch RESET (a third pad resets the counter to 1; [Just Marble, 2021-09-08](https://www.youtube.com/watch?v=HNNx_bWTu9E)); Bombs; Concentrated shot; Shotgun; Super Large Map (the wiki says 1000x1000, unverified); Multiply or Add or Release; Release or Elimination (votes decide whether a captured marble lives); and MIKAN's own **Multiply or Release or Repair** crossing it with Core Destruction (repair walls around the core as strongly as release, 2021-09-12) ([video](https://www.youtube.com/watch?v=jBTtw-9PlNQ)). Also "Team Core Destruction x Multiply or Release" (2021-07-25, 5.4M views) ([video](https://www.youtube.com/watch?v=K9E60vDJC9o)) and "Core Destruction x Minecraft - Multiply or Release" (2023-01-31, 11.3M views) ([video](https://www.youtube.com/watch?v=MRxdOzcue2M)). Carson Jay's own variants: Sabotage button (opponents' shots divided by 4) ([video](https://www.youtube.com/watch?v=Ez75BTVaYoQ)), Only Bombs, Level Up (bases level up) ([video](https://www.youtube.com/watch?v=bkeN6IX_0A0)), and a Giant 100x100 grid, "over 10,000 blocks of territory" ([video](https://www.youtube.com/watch?v=vPFzFfHe6hM)).
- MIKAN also did a 24-colour elimination version ("24 Color Battle Royale", 2021-11-18, 7.1M views) where "the 24th place will not be able to participate in the next race" ([video](https://www.youtube.com/watch?v=pkxbWK48MWU)).

### 3. Territory Wars (Carson Jay Marbles) and the faction ancestor

- "Territory Wars (The Original)", Carson Jay Marbles, 2019-05-22 ([video](https://www.youtube.com/watch?v=LOOflhF1Bjk)) [D]: "Each marble must defend its territory while attacking the other marbles territories. If your base gets destroyed, you're out. Last one alive wins." It says the idea came from the Minecraft Iron Axe "Marble Factions" video ([Part 1, 2018-11-25](https://www.youtube.com/watch?v=r8w9yKlc_oA): 20 marbles each own a faction of 25 squares; squares are won or lost by finishing challenges; eliminated at zero squares).
- MIKAN covers it with credit: "Territory Wars - Hot vs Cold" 2021-08-29 ("Territory Wars concept was originated by @CarsonJay") ([video](https://www.youtube.com/watch?v=EjtntN0Q694)); "Bush Battle x Territory Wars" ([video](https://www.youtube.com/watch?v=IZAdsrc9v2o)); "Pusher x Territory Wars" ([video](https://www.youtube.com/watch?v=liKjMHXPaJA)).
- Carson Jay's other related formats [D]: six-team hexagon map (2019-11-08) so six sides start equal ([video](https://www.youtube.com/watch?v=Uzy_bt3eTys)); "Marble Warriors - King of the Hill" ("Teams must maintain control of the center to gain points. First team to 100,000 points wins", 85 minutes long) ([video](https://www.youtube.com/watch?v=SQzlhVTxKy8)); a "Core Destruction x Multiply or Release x Territory Wars" mashup (2022-07-15) ([video](https://www.youtube.com/watch?v=vh4Q_uL9_EM)). He sells his Algodoo courses as Patreon downloads (stated in video descriptions).

### 4. Score and economy battles (MIKAN)

- Gold Battle: "Which one can get more gold, Red or Blue?" (2020-09-22) ([video](https://www.youtube.com/watch?v=qDHxDKpAmOc)); worker/economy items as above; later numbered up to 10, including "Crane Game 2 - The Gold Battle 8" (2021-07-09, 8.4M views; Planet Crane 2021-07-21; both predate the Core Destruction x Crane Game of 2021-08-05, which supports the inference) and "Planet Crane - The Gold Battle 10". Crane-themed Gold Battle is therefore the likely origin of the "Crane Game" in Core Destruction (inference [I], from titles only).
- Coin Game ("most coins wins"), Line Battle, The Scale ("which one will more marbles on the scale and get treasure"), Team Score Marble Race, Roulette, Triathlon/Decathlon. Jenga: "The marble that destroyed Jenga will be the loser" (inverse objective, 2020-06-18) ([video](https://www.youtube.com/watch?v=vJMjcuqKD68)). Connection Battle, Pusher, Grid Battle (Unity, 2022-07-22, with a free "simulation data" download on MIKAN's Gumroad) ([video](https://www.youtube.com/watch?v=AqL5h0bVMps)).

### 5. Unit and vehicle battles (MIKAN, Carson Jay, Lost Marbles)

- MIKAN: Tank Battle (up to 8+), Pirate Ship Battle, Gun Battle, Train Battle, Tank Squad Battle, Base Battle, Defend the Mother/Parents, Space Battle, Worm Tank Battle.
- Lost Marbles 3D "Trench War" (64 episodes, latest 2026-12-10): "Destroy the enemy's HQ to win! Marbles will randomly select which soldiers to spawn. Soldiers will automatically move towards the enemy base and fire at nearby enemies." ([Trench War 64](https://www.youtube.com/watch?v=y6N6bufb0Sk)) - a marble-chooses-a-unit variant with an HQ as the objective.
- Defence formats: "Cannon Defense" (2021-11-29, **28.1M views**, MIKAN's biggest I sampled, 2v2 teams) ([video](https://www.youtube.com/watch?v=9a5zKKnYS8c)); Cannon Defense 2 in Unity; Zombie Defense in Unity.

### 6. Growth, survival and race formats (outside the arena engine, listed for completeness)

Growing Tree / Coral / Bush battles (territory by growth), Survival races (Shutter Crush, Escape from the Lava), Marble Race, Team Marble Race (30+ numbered), Team Elimination (up to 53 minutes), Worm/Bicycle/Domino/Spider races, Factory builds ("The Marble Factory"), Proliferation (marbles multiply and eat each other, 2020-05-02, 0.9M views) ([video](https://www.youtube.com/watch?v=nj-3YpsObSI)), and playable Unity releases (Shutter Crush Playable, "Marble Release Hockey Battle (Game Play)" where MIKAN plays a CPU) ([video](https://www.youtube.com/watch?v=s5JYHUaimLo)). Playlist index: [MIKAN playlists](https://www.youtube.com/@mikan2d/playlists).

### 7. Close peers and recreations

| Who | What | Notes |
| --- | --- | --- |
| Carson Jay Marbles | Territory Wars originator; Core/Castle Destruction and MoR series of his own | 156K subscribers on watch page; Algodoo; sells courses on Patreon |
| Lost Marbles 3D (channel) | Unity MoR (73 numbered episodes, 2023-2026), Trench War | 30.8K subscribers; descriptions are the clearest plain statement of MoR rules |
| Just Marble | MoR with RESET punishment pad | 2021; Algodoo |
| Marble Factory | Release or Elimination vote variant | per wiki |
| Bandit Marble | small channel, "Ideas from MIKAN", first race a Unity MoR (2021-11-11) | shows how derivative the scene is |
| Physion scene "Multiply or Release" by "Box" | 4 teams, Plinko boards, rotating cannons | [blog](https://physion.net/blog/multiply-or-release-in-physion) |
| [maybe-raven/multiply-or-release](https://github.com/maybe-raven/multiply-or-release) | Rust + Bevy, MIT or Apache-2.0, last pushed 2026-09-27 | tiles per turret; shot-vs-turret trades equal charge; also [itch.io](https://maybe-raven.itch.io/multiply-or-release) |
| [1nkoraMeow/newMultiplyOrRelease](https://github.com/1nkoraMeow/newMultiplyOrRelease) | Unity 2023.2 clone, 111 iterations, `RULES.md` with constants | no license file found (license API returned 404); Chinese-language docs; treat as reference reading only |
| [Ryan4G/phaser3-typescript-marblerace](https://github.com/Ryan4G/phaser3-typescript-marblerace) | Phaser 3 + TypeScript browser game, MIT, 2022 | README: "also called 'Territory Wars' on the BiliBili" |
| [Marble Wars (Bouncy Marble)](https://bouncymarble.itch.io/marble-wars) | Commercial desktop and mobile app: Classic, Multiply, Release modes, tile conquest, map editor, unlocks | cites viral "Multiply or Release" challenges; direct prior art for build-your-own map + run |
| [Malkovith1 "Multiply or Release but don't touch the Reset Button"](https://malkovith1.itch.io/marballs) | Unity, zero-input, 4 combatants, plinko table | comment: "limited engagement without interaction" - suggests letting players place bumpers (author: "That would have to be an entirely new project") |
| [LowBudgetHomebrew Godot HTML5](https://lowbudgethomebrew.itch.io/marble-run-cannon-battle-in-godot-mikan) | "idea: MIKAN", cannon battle, no win condition, no source | comment: author chose not to implement a win condition |
| MIKAN "Marble Race Creator" (Roblox) | "Build, play, and share your own marble race courses" ([game page](https://www.roblox.com/games/123981753731585)) | video "Touch the Core First - Marble Race Creator (Roblox)", 2026-05-17, 1.9M views ([video](https://www.youtube.com/watch?v=OdGHsaYNVW4)). Closest thing to our concept by the originator himself |

## Mechanics by format

Legend: R = recurs across formats; F = format-specific. "-" = not present in the sources I could read. Cells marked (?) are inferred from titles only.

| Mechanic | Core / Castle Destruction | Multiply or Release | Territory Wars | Gold/score battles | Unit/defence battles (Trench War, Cannon Defense) | Class |
| --- | --- | --- | --- | --- | --- | --- |
| 2+ colour-coded sides, viewer picks a side | yes | yes (4 common) | yes (2-6) | yes | yes | R |
| Gravity + marble mechanism (pegs, plinko, pads, machines) as chance source | yes (varies by episode) | yes (plinko to pads) | marbles roam/fight | yes | yes (marble picks unit) | R |
| Per-side resource counter fed by marbles (ammo, gold, points) | yes (ammo / $) | yes (the multiplied count) | - | yes (gold, coins) | (?) | R |
| Doubling / multiplier gate | via MoR crossover only | core mechanic (x2, x4) | - | "Multiply Challenge" | - | R across MoR family, F to MoR |
| Release / fire pad converting counter to shots | crossover | core mechanic | - | - | - | F |
| Cannon or turret emitting shots | yes | yes (rotating, at base centre) | - | - | yes (Cannon Defense) | R |
| Shot types (normal, bomb, spread, laser, flame, gatling, nuke) | yes, with $ prices | variants (bombs, shotgun, concentrated) | - | - | - | R |
| Destructible target "core" or HQ | yes (core + surrounding blocks) | the turret/base | the base | - | HQ / mother cannon | R |
| Blocks shielding the target; repair/revive | yes (Repair, Revivable Castle, Block Recycle) | Repair variant | - | - | - | F to destruction family |
| Territory tile grid, shots recolour tiles | - | yes (grid conversion) | yes | - | - | F (MoR + TW) |
| Gold, workers, shop with prices | Gold Battle crossover | - | - | yes | - | F |
| Spawned units that act autonomously | - | - | - | - | yes (soldiers, zombies, tanks) | F |
| Win: core/HQ destroyed | yes | - | base destroyed = out | - | yes | R |
| Win: last side standing / elimination | team tournaments | yes | yes | elimination variants | - | R |
| Win: threshold (points, % captured, gold) | - | clone [C]: >=98% of pixels | - | yes ("100,000 points") | - | F |
| Time limit | none stated | none stated (clone [C] has none) | none stated | - | - | I could not find any time limit in a video description |
| Per-episode twist modifier (status, density, day/night, sabotage, reset) | very common | common | common | common | common | R (as a content pattern, not an engine part) |
| Live audience input | livestream (chat spawns shots) | - | - | - | - | F, one-off |

Engine-seam reading [I], not from sources: the recurring parts are (1) teams that own entities, (2) a chance mechanism that raises events ("marble entered zone Z"), (3) a per-team resource that those events change, (4) emitters that spend the resource to make shots or units, (5) targets with health, (6) a win-rule that is swapped per mode. Territory grids, shops and unit AI look like optional modules. This matches the throwaway prototype's loop (marbles -> cups/gates -> shot pool -> cannons -> blocks/cores) closely; the prototype is essentially "Core Destruction x Multiply" with a score cup instead of a release pad.

## Scale and pacing

**Scale: nothing verified.** No description, wiki or write-up states peak marble or shot counts. What exists:

- Marble counts are small and per-side: 4 marbles per side in Team Core Destruction, 5 per side in Attacker vs Defender, 1 marble per base to start in the first MoR [W], up to 24 or 32 distinct marble skins in tournament/royale formats [D]. A heavier, "bright" marble is worth 2x or 4x mass [D]. So **marbles on screen at once are probably tens, not thousands** (judgement from team sizes; not counted).
- Shots are where the scale is, but only proxies exist: "100000 Ammo Fireworks" (MIKAN, 2020-12-28, a non-race special) ([video](https://www.youtube.com/watch?v=Qb6uKpHWjpw)); a 100x100 tile MoR ("over 10,000 blocks") ([video](https://www.youtube.com/watch?v=vPFzFfHe6hM)); the wiki's 1000x1000 map claim; Marble Warriors "Fight to 100,000" points. A commenter on the Malkovith1 clone refers to a "1000+" bullet assault.
- The Unity fan clone documents (secondary, one person's reimplementation, not MIKAN's numbers): 4 sides, scatter fire about 1,120 shots per second per turret, 800/s fallback, 220/s direct mode, bullet counts folded into a "value" per bullet (`ammo/32768 + 1`) so one bullet can carry many points, bullets deliberately **not** rigid bodies (a single pooled update with a 48x48 uniform grid for neighbour pairing, "de-physicalised" at iteration 29), 1024x1024 pixel territory map, default start ammo 100,000, win at 98% of pixels, no time limit ([RULES.md](https://github.com/1nkoraMeow/newMultiplyOrRelease/blob/main/RULES.md)). Useful as a sign of how the shot swarm is likely made cheap (aggregate shots, grid-based collision) rather than as a spec.
- The prototype's caps (260 marbles, 500 shots, 500 parts) come from the handoff brief and have no external benchmark here.

**Pacing (video lengths only; real match length unknown because videos may be edited, sped up or trimmed).**
- Core Destruction numbered episodes: mostly 8 to 14 minutes (e.g. 15:17, 12:13, 12:35, 11:46, 12:56, 10:59, 10:26, 8:49, 13:26, 11:21, 13:17); long outliers 18:31 (Pinball) and 20:10 (Causal Loop). Castle Destruction: 7 to 17 minutes.
- MoR by MIKAN 8:40 to 11:46; by Carson Jay 6 to 17 minutes; Lost Marbles Unity episodes about 11 to 13 minutes.
- The prototype's 2 to 3 minute matches are far shorter than any of these. Whether the originals are one continuous 10-minute fight or several phases is unknown to me. If the product wants a kid-length match, that is a deliberate departure.
- Endings: first core destroyed (CD), last side with a base/turret (MoR, TW), or threshold (gold, points). Several MIKAN descriptions frame it as two named sides only, so the end state is a single winner announced in the title question.
- Escalation pattern [I from titles]: series are numbered and every episode adds one twist, so the format is deliberately a platform of modifiers.

## What makes them watchable

I have no direct evidence of viewer reasons beyond creator framing and one third-party comment, so treat this as hypotheses grounded in sources:

- A single framing question in the description ("Which will win, X or Y?", "Choose your team and good luck!"), colour-named marbles/sides and tournament brackets give the viewer a side to root for [D].
- Randomness is the engine of drama: Release-or-Multiply gambles ("whether to release early with a weak attack or wait for a larger one", [W] Physion blog), reset traps and sabotage buttons all create swing moments [D/W].
- Reading the state is simple: counters, health of the core and recoloured territory are visible aggregates.
- Novelty per episode: every numbered episode adds a twist, and MIKAN credits viewer suggestions (Castle Destruction 8: "This idea (fused block & unfused block) was suggested by Kyle Brown in the comments") ([video](https://www.youtube.com/watch?v=VyiRkdOL8Kc)).
- A third-party remark: a MetaFilter commenter describes MIKAN as moving from balanced marble runs to "team-versus-team videos where physics systems interact with built mechanisms" (secondary, from a search snippet of [The new e-Sport?](https://metafilter.com/194889/The-new-e-Sport), page itself not readable).
- One fan clone reviewer's critique is relevant to us: with no interaction it feels limited; suggestions focused on letting the player place bumpers ([itch.io comments](https://malkovith1.itch.io/marballs)).

## What is distinctive to MIKAN (stay clear)

Not legal advice; flag for whoever owns clearance. Mechanics are broadly shared across the scene (Carson Jay, Lost Marbles, Physion, app makers all use them), but the following are identifiably MIKAN's:

- **Names and titles:** "MIKAN" and the logo; the series name "Core Destruction" and its numbered-episode scheme; "Castle Destruction"; episode names such as Crane Game, Ammo Mixer Cannon, Add Status, Causal Loop, The Selection, Escalating Revenge, Shutter Crush, Proliferation, Mix and Separate, Marble Factory, Gold Battle, "Marble Race Creator". "Multiply or Release" is attributed to MIKAN by the wiki and by Physion, but is now a generic genre name used by many creators and a commercial app mode; "Territory Wars" belongs to Carson Jay.
- **Naming of sides and marble skins:** colour lists (Red, Orange, Yellow, Lime, Emerald, Cyan, Azure, Blue, Purple, Magenta, Maroon ... Lavender, Pink, White, Gray, Black) and the special skins **Rainbow, DarkRainbow, LightRainbow, Monochrome**; the recurring **Rainbow vs Monochrome** matchup (#22, 26.4M views) [D]. Avoid the Rainbow/Monochrome pairing as a branded rivalry.
- **Presentation formula:** title question "Which will win, X or Y?"; NCS (NoCopyrightSounds) EDM soundtrack; Algodoo or Unity 2D flat look [D for music; I cannot see the visuals]. I did not see the look, so I cannot characterise it beyond the above.
- **Specific maps:** every numbered episode is a distinct hand-built contraption (crane, pinball, Jenga, scale, factory, etc.). Do not reproduce a recognisable map or its twist verbatim. MIKAN also distributes some Unity simulation data and a hockey game through Gumroad/Shopify ([Gumroad Grid Battle](https://mikanworld.gumroad.com/l/pbajp)); I could not read the terms, so assume those files are off limits.
- **Policy and products:** "Reaction, commentary, and reuse of my videos is not allowed without prior permission" (channel description and content policy); no AI-training/datasets use. MIKAN sells merch with names like "Colorful Marbles", "Seed Factory", "The Humanoid Factory", "Mix and Separate" ([store](https://mikan-sqr-shop.fourthwall.com/)); footer: (c) 2026 MIKAN, no trademark statement found.
- **Closest product overlap:** the Roblox "Marble Race Creator" (build, play and share marble courses) with a "Touch the Core First" mode. Our "build a two-sided arena then run it" is not novel against that, so differentiate on kid-oriented building, a distinct visual identity, and original parts.

## Open gaps

1. Peak marble and shot counts: no source. Needs someone to watch and count a sample of frames, or an engineering decision from the prototype's measurements and the aggregate-shot technique in the fan clone.
2. What the **crane** does in Core Destruction - Crane Game (and the 2021 Algodoo version), and the actual rules of most numbered twists (Add Status, Ammo Mixer Cannon, Create and Destroy, Causal Loop...). Only titles exist.
3. How marbles supply ammunition in Core Destruction proper (marbles-as-shots vs marbles-feed-a-counter): the one explicit description of marbles as cannonballs is the viewer-participation livestream; the Gold Battle crossover is a currency model; the rest is unknown.
4. True match length versus video length (editing, speed-ups). No time limit is stated anywhere I could read.
5. Visual and audio design: not observable; only music credits and colour names are known.
6. Algodoo wiki MoR rules are incomplete ("not yet completed"). The Algodoo wiki page and MIKAN Wikitubia page were read from archive copies (2026-03-19 and 2023-05-27); the latter is stale (it lists 1M subscribers at 2023-04-29 and nothing later).
7. MIKAN's current subscriber count was not extractable from the channel page (the 3D channel shows 295K). Third-party counts conflict.
8. Reddit, Discord and comment threads (the likely places for rule explanations and balance discussion) were not reachable.
9. Unity-clone constants (1nkoraMeow) are from a fan's code with no license I could find; the Chinese README claims to replicate an Algodoo scene, not MIKAN's unity maps. Do not copy; read only.
10. Other peer channels (for example "marblesbattle", credited by Carson Jay) were not examined.

## Sources

Primary (creator-authored, read 2026-12-10):
- MIKAN channel playlists: https://www.youtube.com/@mikan2d/playlists ; Core Destruction playlist https://www.youtube.com/playlist?list=PLdZrAHW9n1aW-KVK_PKAwIjxzbHJqh3lp
- Example video: https://www.youtube.com/watch?v=E_Y_8DXCIRs
- MIKAN hub and content policy: https://mikan000.github.io/ and https://mikan000.github.io/content-policy.html
- Carson Jay Marbles: https://www.youtube.com/channel/UCw04sQpAEMH9hcE1DdQXFUg
- Lost Marbles 3D: https://www.youtube.com/channel/UCUK3ofa8b4kAFBrEYVlPHrA
- Marble Race Creator on Roblox: https://www.roblox.com/games/123981753731585
- Fan-project READMEs: https://github.com/maybe-raven/multiply-or-release , https://github.com/1nkoraMeow/newMultiplyOrRelease , https://github.com/Ryan4G/phaser3-typescript-marblerace

Secondary:
- Algodoo Wiki "Multiply or Release" (archive copy): https://algodoo.fandom.com/wiki/Multiply_or_Release
- Wikitubia MIKAN page (archive copy 2023): https://youtube.fandom.com/wiki/MIKAN
- Physion blog: https://physion.net/blog/multiply-or-release-in-physion
- itch.io: https://malkovith1.itch.io/marballs , https://maybe-raven.itch.io/multiply-or-release , https://bouncymarble.itch.io/marble-wars , https://lowbudgethomebrew.itch.io/marble-run-cannon-battle-in-godot-mikan
- MetaFilter (snippet only): https://metafilter.com/194889/The-new-e-Sport
