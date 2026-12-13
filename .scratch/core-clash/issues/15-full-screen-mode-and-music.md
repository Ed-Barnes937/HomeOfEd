# Full screen mode and music

Type: grilling
Status: claimed
Blocked by: 13, 14, 16

## Question

Is there a second, full screen way to run a match, offered when Play is pressed, and does it carry music? Decide what the full screen mode is (what is hidden, how a child gets in and out of it, whether it is only another view of the same run, and what it is called next to "build" and "run"), and where its music comes from. The NCS research leaves three routes: a visible YouTube embed of NCS's own uploads (adverts, and the child's device details go to YouTube), a paid licence from NCS, or clear-licence tracks hosted by us. Then: how a track is chosen without reading, how music sits with the sound effects and the one mute button, and what credit is owed and where it shows.

## Notes carried in

From the sound session, 2026-12-13. Ed's idea and reasons: the videos that
inspired the project all have impactful, hype music. Music belongs only in
the full screen mode, never on an ordinary run, because a child presses Play
many times to test a build in stages and music would get old quickly. Ed
pictured choosing and streaming NCS tracks; the research says NCS's free
permission does not cover that (see the NCS music ticket). The NCS terms page
was not read in full, so start by having Ed confirm it.

The sound ticket's decisions that bear on this: one speaker button mutes
everything and is remembered on the device; all sound goes through boing's
own sound layer with one loudness limit; nothing is fetched from a third
party for the sound effects.

## Working notes (ticket still open)

**Round 1, 2026-12-13, agreed with Ed**

- **The NCS terms are confirmed.** Ed pasted the whole page (last updated 4
  Dec 2026). Clause 3a grants free use only "in your own videos and streams on
  the Platforms"; 3d(iii) bars use "in any media outside the Platforms"; 3e
  says "games" need "a licence from us". One correction to the research: the
  words "music player" in 3d(i) describe a kind of video ("as the main content
  of a video (for example a visualiser, music player or lyric video)"), not an
  app. It changes nothing: 3d(iii) and 3e rule boing out on their own. Also on
  the page: "A licensing enquiry ... is a request, not a licence" and "We may
  decline any enquiry".
- **Music is hosted by us under a clear licence.** A YouTube embed is ruled
  out. Asking NCS for a licence stays open to Ed and would only add files.
  Ed asked what there is beyond NCS: see
  [Music we can host ourselves: what is there beyond NCS](16-hostable-hype-music.md).
- **It is the same run, watched differently.** Same rules, speed and result;
  the engine cannot tell.
- **Getting in:** a second button beside Play. No question on pressing Play.
- **On screen:** only the arena. A tap brings up a small bar (pause, speed,
  mute, close) that fades again. Close, or the Escape key, returns to the
  build as it was, like Reset. After a win it returns by itself.
- **The name is "full screen".** Ed turned down "show". It is not called a
  mode: on this map a mode is a game mode.
- **It ships in the first release,** as the last build slice so it can slip.
  Tracks are chosen by ear in the build, as the sounds are.

Fact looked up (MDN browser-compat-data, `api.Element.requestFullscreen`,
read 2026-12-13): the browser's own full screen exists in Chrome and in
desktop Safari, on iPad with a button the page cannot remove, and not at all
on iPhone. So on a phone "full screen" can only mean the arena fills the page.
