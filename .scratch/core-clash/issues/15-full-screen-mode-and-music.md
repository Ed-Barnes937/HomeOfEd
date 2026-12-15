# Full screen mode and music

Type: grilling
Status: resolved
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

## Answer

Grilled with Ed over three rounds, 2026-12-13, then **ruled out of scope for
the first release** by Ed: "This is sufficiently complicated I think we leave
it for a follow up after initial release". Asked whether that meant only the
music or the full screen button too, he chose both. So the first release has
only the ordinary Play, and no music.

What follows is the design as far as it got, kept for that follow up. The
round-by-round working notes are in this file's git history.

**Full screen in one paragraph.** A second button beside Play starts a fresh
match with everything but the arena hidden and music playing. It is the same
run watched differently. A tap brings up a small bar, and closing it returns
to the build.

**Agreed with Ed**

- **The same run, watched differently.** Same rules, speed and result; the
  engine cannot tell.
- **Getting in:** a second button beside Play, not a question on pressing
  Play. It works only from the build and always starts a fresh match, so match
  and music begin together. An ordinary run cannot be switched part-way.
- **On screen:** only the arena. A tap brings up a small bar (pause, speed,
  mute, next track, close) that fades again.
- **Getting out:** close, or the Escape key, returns to the build as it was,
  like Reset. After a win it returns by itself.
- **Nothing extra.** No countdown, no bigger win moment, no moving camera.
- **The name is "full screen".** Ed turned down "show". It is not called a
  mode: on this map a mode is a game mode.
- **Music is hosted by us under a clear licence.** A YouTube embed is ruled
  out. Asking NCS for a licence stays open to Ed and would only add files.
- **No track picker.** Each full screen match plays a track at random, never
  the same one twice running, with the "next track" button on the bar.
- **One pool of tracks for every theme,** about five to start. A theme can
  bring its own later.
- **Match sounds play as usual with the music underneath.** The one speaker
  button mutes everything. No separate music switch.
- **Credits** show on a small credits page for grown-ups, reached from the
  build screen, text allowed, never during a match.
- **Tracks are chosen by ear,** by Ed and the kids, as the sounds are.
- Put to Ed as "unless you object", no objection: the music starts with the
  match, pauses when it pauses, and stays at normal speed at 2x and 4x; when a
  track ends another starts; at a win the music stops for the win sound.

**The NCS terms, confirmed.** Ed pasted the whole page
(https://ncs.io/usage-policy/terms, last updated 4 Dec 2026) and I read it.
Clause 3a grants free use only "in your own videos and streams on the
Platforms"; 3d(iii) bars use "in any media outside the Platforms"; 3e says
"games" need "a licence from us". One correction to the NCS research: the
words "music player" in 3d(i) describe a kind of video ("as the main content
of a video (for example a visualiser, music player or lyric video)"), not an
app. It changes nothing. Also on the page: "A licensing enquiry or a
shortlist is a request, not a licence" and "We may decline any enquiry".

**What there is beyond NCS.** See
[Music we can host ourselves: what is there beyond NCS](16-hostable-hype-music.md).
In short: only CC0 and CC BY music plainly may sit at a public address,
chiptune is plentiful, and club-style EDM under those licences is a small
pool that nobody has listened to.

**Put to Ed and left unanswered** (the follow up starts here)

- **Which licences are allowed.** I recommended only CC0 and CC BY for files
  we host, and the owner's written yes for anything else.
- **What happens if nothing sounds hype enough.** I recommended asking a pack
  seller for a written yes, then the NCS indie game enquiry, with the best of
  the free pool as the fallback, and generated music left out.
- **Whether Ed listens to the EDM candidates early.** Four links are in the
  research ticket's findings.
- **Record keeping.** Each track kept with its source page, licence, date and
  credit line beside the file, as boop does, and an automatic check that
  fails if a track has no entry or a CC BY track is missing from the credits
  page.

**My reading, put to Ed, not answered either way**

- Leaving the browser's own full screen any other way closes it the same way
  as Escape.
- A track that has not loaded does not hold the match up; the music joins
  when it is ready, or not at all offline.
- Tracks are fetched only when the full screen button is pressed, so ordinary
  play never pays for them.
- The performance bar must also hold in full screen with music playing.

**Fact looked up** (MDN browser-compat-data, `api.Element.requestFullscreen`,
read 2026-12-13): the browser's own full screen exists in Chrome and in
desktop Safari, on iPad with a button the page cannot remove, and not at all
on iPhone. So on a phone "full screen" can only mean the arena fills the page.

**Not tested**

- Nothing was drawn, built or heard. No child or adult has seen a full screen
  match.
- Whether a second button beside Play confuses a six-year-old.
- How a wide arena sits on a phone held upright. This is the editor's
  question as much as this one's and nobody has settled it.

**What this leaves for the first release**

- **Nothing to build for it.** Full screen is a view of the same run, so the
  engine and mode seam owes it nothing, and no ticket on the map waits for it.
- **No credits page.** The button-sounds notice ships as a file beside the
  recordings, as the sound ticket already reads it.
- **Sound stays as the sound ticket left it:** effects only, no music.

**Terms** (for the follow up): **full screen** (a run started by its own
button and watched with only the arena on screen, with music), **track** (one
piece of music), **credits page**.
