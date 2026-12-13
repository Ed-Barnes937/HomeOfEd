# NCS music: what the licence allows and how it could be streamed

Type: research
Status: resolved
Blocked by: none

## Question

Could boing let a player choose and stream NoCopyrightSounds (NCS) music while a match plays full screen? Find, from NCS's own terms: what its usage policy allows for a website or web app (as opposed to a video or live stream), what credit it requires, and whether any official API, embed or stream exists. For each way the music could reach the browser (an embedded YouTube, Spotify or SoundCloud player, a first-party NCS source, our own copies of downloaded tracks) capture what the provider's terms allow, what it brings with it on a children's app (adverts, cookies, tracking, sign-in walls, a visible player that must not be hidden), and whether playback can be started, stopped and volume-set from our code. Note what a child-directed app owes under the UK Children's Code when it embeds a third-party player. List alternatives with a clear licence to self-host energetic music (Creative Commons and public-domain catalogues). Check this repo for anything that constrains third-party embeds (content security policy, the estate gate).

## Answer

Researched by a background agent, 2026-12-13. Full findings with sources:
[research/14-ncs-music-licence-and-streaming.md](../research/14-ncs-music-licence-and-streaming.md).

**How far to trust this.** No policy page was opened and read in full: this
session's network refuses `ncs.io` and the other policy hosts, and a second
attempt to fetch the NCS terms page failed the same way. The wording below is
what a search restricted to each owner's own site returned from the page, and
the NCS clauses came back the same across several retrievals. Before anything
is built on it, someone should open https://ncs.io/usage-policy/terms and
confirm the quoted clauses. It is one short page.

- **NCS's free permission does not cover boing.** It is granted to
  "Independent Creators" for "your own videos and streams on the Platforms"
  (YouTube, Twitch, TikTok and similar). The terms bar use "in any media
  outside the Platforms" and streaming or sharing the music "on its own",
  naming a "music player", and say "games" need "a licence from us". No
  personal, family or non-commercial exception was found.
- **So our own copies of NCS tracks need a licence from NCS.** There is a
  quote-based form and an "indie game licence"; no price is published.
- **NCS has no official API, embed or stream.** The one npm package
  (`nocopyrightsounds-api`) scrapes ncs.io, which the terms list as misuse.
- **A YouTube embed of NCS's own uploads is the only route that needs no NCS
  licence.** YouTube's conditions: the player stays visible, at least 200 by
  200 pixels, with nothing over it; no background or audio-only play; adverts
  and related videos cannot be removed; a child-directed site must say so to
  Google. Start, stop and volume can be driven from code, but YouTube says
  scripted play "won't work in all mobile environments". Not established:
  whether NCS's videos allow embedding, and whether play starts on iOS from
  our own Play tap.
- **Spotify is out:** its widget terms bar embedding by a service aimed at
  children. **SoundCloud's widget** can be driven from code but may play an
  audio advert first; its age terms were not established.
- **The Children's Code probably does not bind a private family toy**, but
  that does not stop an embedded player receiving a child's IP address, device
  details and cookies as soon as it loads.
- **Music we could host ourselves under a clear licence:** Kevin MacLeod /
  incompetech (CC BY 4.0, a credit on a credits screen) and CC0 packs on
  OpenGameArt (no credit). Nobody has listened to them for fit.
- **This repo:** no Content-Security-Policy anywhere, so nothing blocks an
  embed. The estate gate covers HTML documents only, so audio files we host
  are publicly fetchable. The house pattern so far is to self-host (fonts,
  boop's samples with an `ATTRIBUTION.txt`).
