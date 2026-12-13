# Sound

Type: grilling
Status: resolved
Blocked by: 11

## Question

Does the first release have sound, and how much? Decide which moments make a sound (a marble collected, a marble doubled, a shot fired, shots meeting, a block or core cracking and breaking, a win, editor actions such as stamping and binning), how sound stays bearable at hundreds of marbles and shots, whether each of the four themes carries its own set as Fleet's themes do or all share one, who makes the sounds (made in code, or recorded), and what the mute control is on a shared laptop.

## Answer

Grilled with Ed over three rounds, 2026-12-13. The round-by-round working
notes are in this file's git history.

**Sound in one paragraph.** The first release has sound effects and no music.
Everything a finger presses makes a recorded click. Everything that happens
in a match makes a sound made in code. There is one fixed list of sounds, and
each theme supplies all of it. A busy match is kept bearable by limits, not
by leaving moments out. One speaker button mutes everything. The game must
read fully with sound off.

**What makes a sound**

- **In the match (10):** marble collected, marble doubled, cannon fires, shots
  meet, block cracks, block breaks, core cracks, core breaks, the win, and the
  bumper's boing.
- **Silent in the match:** a marble hitting a peg, wall or spinner; a dropper
  releasing; a marble lost or fading; a shot bouncing or fading.
- **In the editor (4):** stamp, bin and "none left" each have their own sound;
  every other button (tray, ring buttons, play, pause, reset, undo, mirror
  link, mute, the paintbrush) shares one click.
- A sound is the same whatever the value of the marble or shot. Tiny random
  variation between repeats is allowed and is never tied to value.
- The list is the list. Ed: "no special rules that introduce even more
  distinct sounds". No situation gets an extra sound of its own.

**Where the sounds come from**

- **Recorded clicks** for the editor, from
  [button-sounds](https://github.com/joshwcomeau/button-sounds) (Ed's
  suggestion; MIT for code and audio; several takes of each press and
  release, so repeats differ slightly).
- The recordings are copied into boing and played through boing's own sound
  layer. The library's own player and its CDN are not used: one mute, one
  loudness limit, and no request to a third party from the kids' laptop.
- **Made in code** for everything in the match, as Fleet does.

**Themes**

- Each theme supplies every sound on the list. Sounds are similar from theme
  to theme but fitting; themes are not required to differ, and two themes may
  use the same sound where it fits.
- Themes share the same recordings with a different treatment (pitch, and the
  library's lofi crunch for pixels). Each theme has its own code-made match
  sounds.
- Toy box first; the other three get theirs in their own build tickets.

**Busy matches**

- Each kind of sound has a ceiling on how often it plays. Extras are dropped,
  not queued, and a kind gets quieter as it gets busier.
- Core cracks, core breaks and the win always play, over the rest.
- The same ceilings hold at 2x and 4x, and pitch does not change with speed.

**Sides**

- A side's sounds come more from its own speaker, gently. Sound cannot carry
  a side's colour, so position is the only way to hear who did what.

**Mute and level**

- One speaker button, always on screen in build and run, remembered on the
  device. Sound is on at first open. No volume slider.
- Overall level is quiet, about a third of full volume.
- Pausing silences everything at once. A hidden tab is silent.
- Stamping a part with a linked twin makes one sound, not two.
- "None left" is a soft thud, not a buzzer.
- The win sound is a short flourish of a second or two, and the match sounds
  stop after it.

**Performance**

- The performance bar is measured with sound on.
- Sound is the first thing to give when a map is too heavy: it thins out
  before controls, frames or sim speed suffer. This extends the order set in
  the performance bar ticket.

**Choosing the actual sounds**

- Left to the build. The spec fixes the list, the rules and the limits.
- The build includes a sound board (a page inside boing, kept as a tool,
  driven by the real sound layer and the real match).
- Ed and the kids signing off each theme's sounds by ear is a required step
  in that theme's build ticket.

**Music**

- Not in this ticket. Ed wants music only in a full screen mode offered when
  Play is pressed, never on an ordinary run. It has its own ticket,
  [Full screen mode and music](15-full-screen-mode-and-music.md), informed by
  [NCS music: what the licence allows and how it could be streamed](14-ncs-music-licence-and-streaming.md).

**Tried and ruled out**

- **Value you can hear** (a brighter marble higher, a bigger shot deeper and
  louder). I proposed it; Ed: "keep sounds consistent".
- **A sound for every bounce.** Hundreds a second. Only the bumper sounds.
- **The library as shipped** (its own player, files from a public CDN).
- **A throwaway sound board now**, with the picks written into the spec.
  Picks made without hearing a busy match would likely be redone.
- **A volume slider.** The laptop has volume keys.
- **Music on every run.** Ed: a child presses Play many times to test a build
  and music would get old quickly.

**My reading, not confirmed in so many words**

- Ed did not see this answer before I closed the ticket. Every point above
  was agreed question by question; the wording and grouping are mine.
- The paintbrush button counts as "every other button" and shares the click.
- The ceilings, how much quieter a busy kind gets, how far a side's sounds
  lean to its speaker and the overall level are starting values to tune by
  ear, like the rules ticket's starting numbers.
- Nothing plays before the first tap. That is a browser rule, not a choice.
- An automatic check confirms every theme supplies every sound on the list,
  alongside the theme checks from the name and look ticket.
- The copied recordings ship with the library's MIT notice, the way boop
  ships an `ATTRIBUTION.txt` with its samples.

**Not tested**

- Nobody has heard anything. No sound was made or played in this session.
- button-sounds has not been tried in this repo. Whether its clicks suit a
  six-year-old's toy, and which of the 50 fit which theme, is unknown.
- What sound costs on the Air is unmeasured. The bake-off harness has none.
- Whether one click for most buttons is enough for a child to tell that a
  tap landed.
- On an iPhone the silent switch may silence the game's sound entirely. I
  believe this is how Safari treats this kind of audio; I did not check it.

**Carried to later tickets**

- **The engine and mode seam:** the match reports each moment on the list
  with its side and where it happened; sound only listens and never feeds
  back into the match. If the sim runs in a worker these reports cross to the
  page each step. The limits work in real time, not sim time, so 4x needs no
  special case. A mode that brings its own parts brings their sounds onto the
  list, and every theme must then supply them.
- **Engine bake-off on the Air:** run the stress scene with sound on, at its
  ceilings, before calling the bar met.
- **Kid-proofing:** sound may back up a signal that a map cannot work, but is
  never the only signal, and adds no new sound without reopening the list.
- **Full screen mode and music:** one mute covers music too; music goes
  through the same sound layer and loudness limit.
- **The theme contract and its checks (fog):** a theme supplies sounds as
  well as drawing.
- **The spec:** a candidate for an ADR once the app exists: recordings copied
  in and played through boing's own sound layer in place of the library's
  player.

**Terms** (for the app's `CONTEXT.md` once the app exists): **sound list**
(the fixed set of named sounds every theme supplies), **recording** (a sound
from an audio file) and **made sound** (one built in code), **ceiling** (the
most often one kind of sound may play), **sound board** (the page for hearing
and tuning a theme's sounds).
