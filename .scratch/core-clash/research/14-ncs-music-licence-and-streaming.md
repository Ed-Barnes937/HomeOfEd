# NCS music: what the licence allows and how it could be streamed

Ticket: `.scratch/core-clash/issues/14-ncs-music-licence-and-streaming.md`
Researched: 2026-12-13. All web pages were retrieved on that date.

Evidence tags:

- **[R]** read directly in this session (files in this repo, the npm registry record).
- **[P]** primary page (the owner's own terms, docs or guidance), with the wording as the web search tool returned it from that page. Quotes are "as retrieved". See the limit below.
- **[S]** secondary (forum, blog, third-party summary).
- **[U]** could not be verified beyond a lead.

**Limit on verification, read this first.** This sandbox refused direct fetches of `ncs.io` and `developers.google.com` (host not on the network allowlist), and no page-fetching agent was available to me. So no policy page was opened and read in full. Every web claim below comes from the search tool, restricted to the owner's own domain, which returns passages of the page. Where I put text in quotation marks it is what the tool returned as the page's wording, and the key NCS clauses came back the same way across three or more separate retrievals. Treat **[P]** as "primary source, not a full read". Before anything is built on the NCS findings, open https://ncs.io/usage-policy/terms and confirm the four quoted clauses in section 1. It is one short page.

## Summary

- **NCS's free permission does not cover boing.** The current NCS terms grant a free permission only to "Independent Creators" for "your own videos and streams on the Platforms" (YouTube, Twitch, Facebook, Instagram, Snapchat, TikTok and similar). They bar using NCS Music "in any media outside the Platforms", bar streaming or sharing it "on its own" including as a "music player", and say that anything else "including brands, businesses, games, film and TV, needs a licence from us". There is no non-commercial, personal or family exception in what was retrieved. **[P]**
- **Self-hosting downloaded NCS files is therefore outside the free permission.** It needs a licence from NCS (there is a quote-based licensing form and an "indie game licence"). No price is published. **[P]**
- **NCS has no official API, embed or stream.** The only programmatic route is an unofficial scraper (`nocopyrightsounds-api` on npm), and the NCS terms list scraping, bots and automated downloading as misuse of the site. **[R]** for the scraper, **[P]** for the terms.
- **A YouTube embed of NCS's own uploads is the only route where the music itself is licensed by someone else (YouTube).** It comes with hard conditions from YouTube: the player must stay visible, at least 200 by 200 pixels, with nothing over it; no background or audio-only use; adverts cannot be turned off by the embedder; related videos cannot be removed; a child-directed site must self-designate with Google. Start, stop and volume are scriptable, but YouTube's own docs say scripted play "won't work in all mobile environments". **[P]**
- **Spotify rules itself out.** Spotify's Widget Terms say a service targeted to children may not embed Spotify at all, and its Developer Policy says not to build products targeted to children and not to create a game. **[P]**
- **SoundCloud's widget is scriptable (play, pause, volume)** and embedding is an intended feature, but an audio advert can play before an embedded track, and SoundCloud's terms have limits on sites built around one artist or genre. Its mobile behaviour and age terms were not established. **[P]** and **[U]**
- **The Children's Code probably does not bind a family-only toy, but the third party's data collection happens anyway.** The code applies to "information society services" (services "normally provided for remuneration") that are "likely to be accessed by children", and the UK GDPR does not apply to purely personal or household activity. Both points favour a private family app. Neither stops YouTube or SoundCloud receiving a six-year-old's IP address, device details and cookies the moment a player loads. **[P]** for the wording, my reading for the application.
- **Clear-licence alternatives exist for self-hosting.** Best evidenced: Kevin MacLeod / incompetech (CC BY 4.0, his FAQ covers video games, credit on a credits screen) and CC0 packs on OpenGameArt (for example Juhani Junkala's "5 Chiptunes (Action)", CC0, no credit required). Free Music Archive explicitly tells app developers to host files on their own server under each track's CC licence. **[P]**
- **Nothing in this repo blocks or restricts a third-party embed.** There is no Content-Security-Policy anywhere in the shared server or the apps. The estate gate guards HTML documents only: static assets, which is where self-hosted audio would live, are deliberately ungated. The house pattern so far is to self-host (fonts, boop's samples with an `ATTRIBUTION.txt`). **[R]**

## 1. What NCS's own terms grant

Sources: Terms of use https://ncs.io/usage-policy/terms (the search index showed this page as updated about nine days before 2026-12-13); Usage policy https://ncs.io/usage-policy ; Help Centre https://ncs.io/help ; Licensing https://ncs.io/licensing ; How to credit https://ncs.io/help/how-to-credit-ncs-music . All **[P]**.

**Which document governs.** The usage policy page is a plain-language companion. The terms say that if the usage policy "and these terms ever differ, these terms win". The Help Centre says NCS changes the terms "from time to time, and they're binding".

**The grant.**

> "If you are an Independent Creator, we give you a free, non-exclusive, non-transferable and revocable permission to use NCS Music in your own videos and streams on the Platforms"

on condition that the track is credited and the terms and usage policy are followed.

**To whom.** An Independent Creator is described as a person or small group making content mainly for their own channel or personal brand, who gains nothing commercial from NCS Music beyond platform ad revenue, viewer gifts paid through the platform, sponsorship of their own videos and streams, and paid ads promoting them. "A company or organisation whose activities go beyond this is not an Independent Creator." (Definition retrieved as a close paraphrase, last sentence as a quote.)

**For what kinds of product.** Only videos and streams on "the Platforms", defined as "online services made mainly for user-made content, such as YouTube, Twitch, Facebook, Instagram, Snapchat and TikTok". A website, web app or game is not a Platform and is not a video or stream.

**What is barred "unless we agree otherwise in writing".** As retrieved:

- "release, sell, stream or share NCS Music on its own, including as the main content of a visualiser, music player or lyric video"
- use "NCS Music, or content containing it, in any media outside the Platforms"
- change it beyond cutting it to fit a video, or in a way that changes its character
- register it "with a content identification system (such as YouTube Content ID)"
- use it "to train, test or improve artificial intelligence or machine learning systems"

**Everything else needs a licence.**

> "Anything outside this permission, including brands, businesses, games, film and TV, needs a licence from us."

The Help Centre gives one worked example of the boundary: for radio, events and shops, "Not for free. Free use covers your own online videos and streams. Anything beyond that needs a licence."

**Commercial versus non-commercial.** The free permission is defined by who you are and where the content goes (creator videos and streams on Platforms), not by whether money is made. Creators may monetise. A non-commercial use outside the Platforms is still outside the permission. No personal-use, family-use, educational or non-commercial exception appeared in any retrieval of the terms, usage policy or Help Centre. **[P]** for the text, and the absence is "not found", not "confirmed absent".

**The permission is personal and revocable.** "This permission is personal to you. You can't pass it on or give anyone else permission to use it." And: "We may withdraw permission to use a track, or your permission to use NCS Music, at any time", for example if NCS's rights in a track change or the terms are broken. The terms do not promise "that any track will stay available".

**Credit.**

- Where: "credit the Artist and song(s) used in the description of your video/livestream" (usage policy FAQ, https://ncs.io/usage-policy/1/faqs-usage-policy). On TikTok, Instagram and YouTube Shorts the ask is to tag @nocopyrightsounds and add #ncs instead.
- What: the current Help Centre says to press "Copy credit" on the track's page (or copy it when downloading) and paste that. The block names the song and artist, carries a "Music provided by NoCopyrightSounds" line and a free download/stream link, and older track pages add a "Watch:" link to the YouTube upload. The pattern returned was "Song: Artist - Title [NCS Release]". I did not retrieve one complete credit block character for character, so do not treat that as the exact text. **[P]** for the shape, **[U]** for the exact string.
- The credit rule is written for a video or stream description. The terms say nothing about how to credit inside an app, because an app is not a permitted use.

**Older "NCS Release" tracks versus newer ones.** Nothing retrieved draws a licence line between older and newer releases. "[NCS Release]" appears as part of the track title in the credit format. What the pages do say: old credits still work because the ncs.io link in an old credit still leads to the track's page; NCS may withdraw a single track; no track is promised to stay available. Whether particular older tracks have been withdrawn, and which, could not be established. **[P]** for those three statements, **[U]** for any list.

**Downloading and re-hosting.** Downloads from ncs.io are free and need no account: 3 tracks a day without an account, 20 a day signed in, resetting at midnight local time (Help Centre). Signing in means accepting the terms. Downloading a file is allowed. What you may then do with it is the grant above. Serving the files from our own server to play in a web app is a use outside the Platforms, and if a player can pick a track and listen it is close to the "music player" case the terms name. The gate does not change this: see section 6, static assets are publicly fetchable. **[P]**

**Getting a licence.** NCS says "a licence is needed for company or commercial use across all gaming, advertising, TV, film, industrial and B2B". Games go through the commercial licensing form at https://ncs.io/licensing . A "small or unreleased game" may fit an "indie game licence" that "asks only your budget and the basics". Quotes are per project (what, which songs, where it runs, how long, budget). No price is published. A licensing email, licensing@nocopyrightsounds.co.uk, appears on NCS's channel pages. **[P]** Whether NCS would license, free or paid, a private family web toy is unknown: only asking would tell. **[U]**

## 2. Official API, embeddable player or stream

- **None found.** ncs.io has an on-site player bar. No retrieved NCS page offers an API, an embed code, a widget or a stream URL for third-party sites. Searches of ncs.io for "API", "embed" and "widget" returned nothing first-party. **[P]** for the pages seen, and "none found" is not proof of absence.
- **Unofficial scraper.** `nocopyrightsounds-api` on npm, read from the registry record on 2026-12-13 **[R]**: version 3.0.2, GPL-3.0, first published 2021-07-05, last modified 2024-03-15, repository `github.com/KaninchenSpeed/NoCopyrightSounds-API`. Its README opens: "This is a webscraper designed to provide api like access to the NCS website." It lists and searches songs and returns a `previewUrl` and `download` URLs that point at NCS's own files. A sibling project wraps it as a server for other languages. A PyPI wrapper (`ncspy`) states NCS "does not have public APIs" **[S]**.
- **Standing of the scrapers.** They are not endorsed by NCS. The NCS terms list as misuse of the site "downloading in bulk or by automated means, scraping, using bots, getting round limits or security", and NCS "may limit, block or remove access". **[P]** So using a scraper, or hotlinking the audio URLs it returns, breaks the site terms as well as falling outside the music permission. A scraper can also break without notice whenever the site's HTML changes (the package was last touched in March 2024).
- **Official presence elsewhere.** NCS has an official YouTube channel (@NoCopyrightSounds), a Spotify account with public playlists (https://open.spotify.com/user/nocopyrightsounds , for example "NCS Releases") and a SoundCloud account (soundcloud.com/NoCopyrightSounds). **[P]** These are what an embed route would point at.

## 3. Each route to the browser

### (a) YouTube IFrame Player embed of NCS's own uploads

Whose licence: YouTube's. The UK YouTube Terms of Service say "You may also show YouTube videos through the embeddable YouTube player." (https://www.youtube.com/static?gl=GB&template=terms) **[P]** The embedder is then bound by the YouTube API Services terms.

What YouTube's terms require (Developer Policies https://developers.google.com/youtube/terms/developer-policies ; Required Minimum Functionality https://developers.google.com/youtube/terms/required-minimum-functionality ; policy guide https://developers.google.com/youtube/terms/developer-policies-guide). All **[P]**:

- **Minimum size.** The embedded player's viewport must be at least 200px by 200px, and if controls are shown it must be large enough to fully display them. Google recommends at least 480 by 270 for a 16:9 player.
- **No hiding or overlaying.** "You must not display overlays, frames, or other visual elements in front of any part of a YouTube embedded player, including player controls." The one carve-out retrieved: overlays for obtaining user consent or for playback controls, so long as they do not conflict with the player's own UI. "You must not make changes to the YouTube player that are not explicitly described by the API documentation."
- **No background or audio-only playback.** The policies prohibit features that play content "from a background player, meaning a player that is not displayed in the page, tab, or screen that the user is viewing", and prohibit using the API to "separate or isolate video or audio components from a video".
- **Autoplay.** "An API Client must not initiate an automatic playback until the player is visible and more than half of the player is visible on the page or screen." Only one auto-playing player per page. The policy also notes that with autoplay on, "playback data collection and sharing will therefore occur upon page load", and that setting autoplay to false limits what is shared before the user interacts.
- **Identify yourself.** Embedded-player clients must send the HTTP Referer header and must not suppress it. Player error 153 (added 9 July 2025) signals a missing Referer. (https://developers.google.com/youtube/iframe_api_reference)
- **Links stay.** The guide lists as prohibited "Blocking a link that would normally appear in the YouTube player from appearing in your application."

What comes with it:

- **Adverts.** "Embedded videos will honor the same ad enablement settings as videos on youtube.com", and embedded videos can show skippable or non-skippable in-stream ads. The uploader's only way to stop ads on embeds is to turn off embedding altogether. The embedding site has no ad switch. (https://support.google.com/youtube/answer/132596) **[P]** Whether NCS's uploads currently carry ads was not checked. **[U]**
- **Related videos cannot be removed.** With `rel=0`, "related videos will come from the same channel as the video that was just played". So the end screen, the title and the YouTube logo are tappable routes out to more NCS videos and to youtube.com. (https://developers.google.com/youtube/player_parameters) **[P]**
- **Cookies and youtube-nocookie.com.** Privacy-enhanced mode means using the `youtube-nocookie.com` embed domain. YouTube Help says a view in that mode "will not be used to personalise the YouTube browsing experience" and ads in that player are non-personalised. The Help page does not say which cookies are or are not set. (https://support.google.com/youtube/answer/171780) **[P]** The exact cookie and storage behaviour is **[U]**.
- **Child-directed sites must self-designate.** Same Help page: if your website or app is child-directed and you embed YouTube content, "you must self-designate your site or app using these tools, as required by the YouTube API Terms of Service and developer policies, even if you embed YouTube videos with the privacy-enhanced mode player." An older version of the page adds that this stops personalised ads and that "some features will be turned off in the embedded player". The tools are at https://support.google.com/policies/answer/9664901 (for websites, tagging the site through Search Console). The Developer Policies (section III.J as retrieved) say a child-directed API client must comply with COPPA and GDPR, notify Google of its child-directed status, and not serve personalised ads. **[P]** Which features are turned off is **[U]**.
- **"Made for kids" videos.** A separate rule about individual videos: for each embedded video designated Made For Kids, "API Clients must turn off tracking and make sure that all data collection with respect to that player is compliant with applicable law(s)". NCS music videos are unlikely to carry that designation, but that was not checked. **[P]** for the rule, **[U]** for NCS's videos.
- **Age.** The UK YouTube terms set a minimum age of 13 to use the service, with children of all ages able to use it where a parent or guardian enables it (wording retrieved as a paraphrase). **[P]**
- **Whether NCS's videos allow embedding.** Embedding is a per-video owner setting ("Allow embedding" in YouTube Studio, https://support.google.com/youtube/answer/6301625). If it is off the player raises error 101 or 150. I could not test any NCS video from this sandbox. **[U]** It is a thirty-second check in a browser.
- **Whether NCS objects to an embed.** The NCS terms retrieved do not mention embedding. They do say you may link to NCS pages provided your site follows the usage policy. An embed of NCS's own upload is YouTube showing the video under YouTube's licence, which is a different thing from us "using NCS Music", but NCS's "music player" restriction shows the kind of use it does not want, and nothing retrieved settles how NCS would read a picker of embedded NCS videos inside a game. **[U]**

Control from our code (IFrame Player API, https://developers.google.com/youtube/iframe_api_reference) **[P]**:

- Start, stop, volume: yes. `playVideo()`, `pauseVideo()`, `stopVideo()`, `setVolume(0 to 100)`, `mute()`, `unMute()`, `loadVideoById()`, plus state events.
- iOS Safari without a fresh tap: not reliably. The reference's mobile section says the HTML5 video element in certain mobile browsers "only allows playback to take place if it's initiated by a user interaction", and that "autoplay, playVideo(), loadVideoById() won't work in all mobile environments". An `onAutoplayBlocked` event (since November 2023) reports a blocked attempt. Whether a tap on our own Play button, followed by a scripted `playVideo()` into the cross-origin iframe, counts as the user's gesture on iOS Safari was not established from a primary source. Chrome documents delegating autoplay to a cross-origin iframe with `allow="autoplay"` (https://developer.chrome.com/blog/autoplay); I found no WebKit statement either way. **[U]** Assume the child may have to tap the YouTube player itself on an iPhone or iPad until tested.
- Must something visible stay on screen: yes. The player, at 200 by 200 or larger, unobscured, in the screen the user is looking at.

One practical point, not from a source and to be tested: in browser full screen only the full-screened element and its descendants are drawn, so the player iframe would have to sit inside the full-screened container, taking a 200 by 200 or larger rectangle out of the arena.

### (b) Spotify embed and Web Playback SDK

Sources: Widget Terms of Use https://developer.spotify.com/documentation/embeds/terms ; Developer Policy https://developer.spotify.com/policy ; Web Playback SDK https://developer.spotify.com/documentation/web-playback-sdk ; iFrame API https://developer.spotify.com/documentation/embeds/references/iframe-api ; Embed troubleshooting https://developer.spotify.com/documentation/embeds/tutorials/troubleshooting . All **[P]** unless marked.

- **Children.** The Widget Terms say a site or service targeted to children may not embed or otherwise use the Spotify Platform, and "Where you have actual knowledge that specific people on your site or service are under 13, you must not use the Widgets." The Developer Policy says not to build products and services targeted to children, and that users known or suspected to be children must be blocked from the Spotify Platform. For a toy made for a six-year-old this is a plain no on Spotify's own terms.
- **Games and sync.** The Developer Policy's prohibited list includes "Do not create a game, including trivia quizzes", and a rule (III.6 as retrieved) against synchronising sound recordings with visual media. These bind API and SDK use.
- **Commercial use.** "The Spotify Play Button may not be used for commercial purposes. This restriction does not prohibit you from embedding the Spotify Play Button on Websites that contain advertising."
- **Web Playback SDK.** "requires a Spotify Premium subscription" (mobile-only Premium tiers excluded), and needs the listener to sign in and authorise the app. It has `setVolume`. Every child's device would need a signed-in Premium account.
- **Embed (iframe).** The iFrame API exposes `togglePlay`, `resume`, `seek`, `loadUri`, `restart`, `destroy`. No volume method. The docs describe it around podcast episodes. The embed is a visible widget by nature.
- **30 second previews.** The official troubleshooting page says "in some situations the Embed will only stream a preview clip of less than 30 seconds", naming a missing `allow="encrypted-media"` attribute and unsupported browsers as causes. That logged-out listeners get a 30 second preview and only logged-in (by many reports, Premium) listeners get full tracks is widely reported on Spotify's community forum but I did not retrieve it from official docs. **[S]**
- **Spotify's consumer minimum age in the UK.** Not retrieved. **[U]**
- iOS Safari without a tap: not established, and moot given the children rule. **[U]**

### (c) SoundCloud widget

Sources: Widget API https://developers.soundcloud.com/docs/api/html5-widget ; Terms of Use https://soundcloud.com/terms-of-use ; Ads help https://help.soundcloud.com/hc/en-us/articles/115003447287-Ads-on-SoundCloud ; GDPR help https://help.soundcloud.com/hc/en-us/articles/360004066174-General-Data-Protection-Regulation-GDPR ; embed help https://help.soundcloud.com/hc/en-us/articles/115003453587-Embedded-players . All **[P]** unless marked. The search index showed an old date on the Terms of Use page, so check the live page.

- **Embedding is an intended feature.** The terms describe the embeddable player as meant for incorporation into users' own sites, third-party sites and social profiles.
- **Limits.** Without SoundCloud's prior written consent you may not use the players to build a separate service that substantially copies SoundCloud, nor (as retrieved) embed content into a site dedicated to one artist or genre. You may not imply that SoundCloud or an artist endorses your site. An NCS-only track picker sits close enough to the "one artist or genre" wording that the live clause should be read before relying on this route.
- **Adverts.** An audio ad can play at the start of an embedded track when the track's owner is in SoundCloud's creator revenue programme and has ads enabled. The embedding site gets no say and no share. Whether NCS's tracks have ads enabled was not checked. **[U]**
- **Data.** SoundCloud's GDPR help says sites that embed the player should tell their visitors that SoundCloud may collect usage data, and that no data processing agreement is needed for embedded players. What cookies the widget sets was not retrieved. **[U]**
- **Owner controls.** Track owners can switch the embed code off per track, and can disable playback in third-party apps using the API. Whether NCS's SoundCloud tracks are embeddable was not tested. **[U]**
- **Control from our code.** Yes: `play()`, `pause()`, `toggle()`, `seekTo(milliseconds)`, `setVolume(0 to 100)`, and events `PLAY`, `PAUSE`, `FINISH`, `SEEK`, `PLAY_PROGRESS` via `bind()`.
- **iOS Safari without a tap.** The Widget API docs retrieved say nothing about mobile. Same open question as YouTube about gestures and cross-origin iframes. **[U]**
- **Must something visible stay on screen.** The widget is an iframe with its own UI. Whether SoundCloud's terms forbid hiding it was not retrieved. For custom players built on the API (a different product from the widget) the developer guide requires crediting the uploader, showing the SoundCloud logo and linking to the SoundCloud URL. **[P]** for the custom-player rule, **[U]** for hiding the widget.
- **SoundCloud's minimum age.** Not retrieved. **[U]**

### (d) Self-hosting downloaded NCS files

- **Licence.** Outside the free permission for all the reasons in section 1: not a video or stream, not on a Platform, and close to a "music player". Needs a written licence from NCS. **[P]**
- **Control.** Full. An `<audio>` element or Web Audio gives start, stop, seek and volume, with no third-party request, no adverts, no cookies and nothing that has to stay on screen (apart from whatever credit a licence asks for).
- **iOS Safari.** Playback must be started by a user gesture. WebKit: calling `play()` counts only when it runs directly inside a `touchend`, `click`, `doubleclick` or `keydown` handler (https://webkit.org/blog/6784/new-video-policies-for-ios/ , and "assume any audio or video playback needs a click", https://webkit.org/blog/7734/auto-play-policy-changes-for-macos/). **[P]** Pressing Play, or choosing a track in the full screen picker, is such a gesture, so first-party audio started from that handler needs no extra tap. Fleet already works this way: nothing plays before the first tap, and `apps/fleet/src/sound/webAudioDriver.ts` resumes a suspended audio context. **[R]**
- This technical picture is the same for any self-hosted music, which is why section 5 matters.

### (e) Anything first-party from NCS

Nothing usable. No API, embed or stream (section 2). The site's own player lives on ncs.io only. Hotlinking NCS's audio or preview URLs, by hand or via the scraper, breaks the site terms and is the same out-of-scope use as (d). **[P]**

### Side by side

| Route | Licence position | Our code can start / stop / set volume | iOS Safari without a fresh tap | Must stay visible | Comes with |
|---|---|---|---|---|---|
| YouTube embed | Allowed by YouTube's terms, with conditions. NCS's view of it not established | Yes / yes / yes | Not reliable per YouTube's docs; gesture question untested | Yes: player 200x200 or larger, unobscured | Adverts the embedder cannot switch off, related videos, links out, Google data collection, self-designation as child-directed |
| Spotify embed / SDK | Barred for a service targeted to children; games barred for API use | Toggle only on embed, no volume; SDK needs Premium and sign-in | Not established | Yes (widget) | Sign-in, Premium, previews |
| SoundCloud widget | Embedding intended; "one artist or genre" limit to check | Yes / yes / yes | Not established | Widget UI; rule on hiding not established | Possible pre-roll audio ad, SoundCloud data collection |
| Self-hosted NCS files | Not covered. Needs a licence from NCS | Yes / yes / yes | Works from the Play tap | No | Nothing third-party |
| NCS first-party | Does not exist; scraper breaks site terms | n/a | n/a | n/a | n/a |
| Self-hosted CC0 / CC BY music | Clear (section 5) | Yes / yes / yes | Works from the Play tap | No (a credits screen for CC BY) | Nothing third-party |

## 4. UK Children's Code: what embedding a player owes

Sources, all ico.org.uk **[P]**: "Services covered by this code" https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/services-covered-by-this-code/ ; "Code standards" (same path, `/code-standards/`) ; "Data sharing with a third-party organisation" and "Privacy and data use settings" under the best-interests framework ; "Recommended actions in the Children's code" ; "Who does the UK GDPR apply to?" https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/personal-information-what-is-it/who-does-the-uk-gdpr-apply-to/ ; "Guidance on the use of storage and access technologies" https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guidance-on-the-use-of-storage-and-access-technologies/ . This is not legal advice.

**Scope wording.**

- The code applies to "relevant information society services which are likely to be accessed by children" (section 123, Data Protection Act 2018). It "is not restricted to services specifically directed at children". A child is anyone under 18. "Likely" means more probable than not.
- An information society service is "any service normally provided for remuneration, at a distance, by electronic means and at the individual request of a recipient of services". The ICO calls this broad: online games, apps and content streaming services are listed examples, and a service free to the user but funded by advertising still counts.
- "This code also covers not-for-profit apps, games and educational sites, as long as those services can be considered as 'economic activity' in a more general sense."
- Separately, the UK GDPR itself does not apply to processing for purely personal or household activity. The ICO's wording: there can be "no link to professional or commercial activity", and online activity counts as personal use "as long as information is only shared with friends and family, and not posted to the public at large".

**Does "private, family use, behind a gate" change the picture?** On the code's own wording, probably yes for the owner's own duties, with caveats.

- For: boing is not offered for remuneration, carries no adverts, and is not offered to the public. It is hard to call a family toy "economic activity". And a household's own processing is outside the UK GDPR. The ICO pages retrieved do not address a hobby or family service directly, so this is my reading of the scope words, not an ICO statement. **[U]** as a conclusion.
- Against, or at least limiting: (1) the repo already records that this status depends on the audience staying the household. ADR 0057 allows a "supervised household pilot" and requires counsel sign-off before any non-household account exists. (2) The gate is "a door, not a vault" (ADR 0093): it decides who is playing and is not access control in a legal sense. (3) boing is made for children, so if it were ever opened wider the code's "likely to be accessed by children" test is met at once. (4) The exemption covers the household's processing. It does nothing about what the third party does.

**The third party is in scope whatever boing is.** YouTube, Spotify and SoundCloud are commercial services and controllers in their own right. Loading their player from a child's browser sends them at least the child's IP address and device and browser details, and lets them set or read cookies and other storage, under their terms, which assume a user of 13 or over. That is the substance the code's standards are aimed at, whether or not the code formally applies to the page doing the embedding.

**The standards that bear on an embed**, if the code applied or is used as the yardstick:

- **Default settings (standard 7).** "Settings must be 'high privacy' by default (unless you can demonstrate a compelling reason for a different default setting, taking account of the best interests of the child)." The ICO's settings guidance adds that settings which allow sharing children's data "with other users or third parties are set to off by default".
- **Data sharing (standard 9).** "Do not disclose children's data unless you can demonstrate a compelling reason to do so, taking account of the best interests of the child." The recommended actions: "obtain assurances, and do due diligence, on third parties you are sharing data with", and default sharing settings must name the purpose and the recipient, because "Settings which allow general or unlimited sharing are not compliant."
- **Profiling (standard 12).** "Switch options which use profiling 'off' by default (unless you can demonstrate a compelling reason for profiling to be on by default, taking account of the best interests of the child)." Relevant because ad-funded players profile by default. YouTube's privacy-enhanced mode and child-directed self-designation are the levers YouTube offers for this.
- Read together: a third-party player would have to be off until someone chooses it, loaded only at that point, in its most private mode, with the provider named. "Music background" is a weak candidate for a "compelling reason" to share a child's data when self-hosted audio shares none. That last sentence is my reading.

**Cookies (PECR), which is separate from the code and from the UK GDPR's household carve-out.** The ICO's storage and access guidance uses embedded YouTube video as its example. Where a site embeds YouTube videos, the "strictly necessary" exemption "may not apply". Its recommended set-up: configure the player so nothing is set when the page loads, tell the user beside the embed that pressing play will trigger those technologies, and use privacy mode where available. With that, "no consent is required, as the user has been informed and wants to access the content". The alternatives it gives are a consent prompt or an external link instead of an embed. **[P]** Whether PECR's cookie rule bites on a purely domestic site was not researched. **[U]** A six-year-old is not the reader that notice was written for, which is why a grown-up setting is the natural home for it.

## 5. Alternatives with a clear licence to self-host

"Plainly allowed" means the licence text retrieved says so without interpretation. Because static assets are ungated (section 6), any file we host is fetchable by URL, so licences that forbid "standalone" distribution deserve care.

| Catalogue | Licence | Credit required | Serving the file from our own server | Evidence |
|---|---|---|---|---|
| **Kevin MacLeod, incompetech.com** | Creative Commons Attribution 4.0 (some cached FAQ pages still say 3.0; use the version named on the track) | Yes. FAQ template: track title, "Kevin MacLeod (incompetech.com)", the licence name and URL. For video games the FAQ says to credit him, usually on a credits screen in the settings menu | Plainly allowed: CC BY permits copying and redistribution in any medium for any purpose. A paid no-credit licence also exists | **[P]** https://incompetech.com/music/royalty-free/faq.html ; https://creativecommons.org/licenses/by/4.0/deed.en . Catalogue has an Electronica genre and tracks tagged as looping for games. Whether it is "hype" enough is a listening job |
| **OpenGameArt.org** | Per asset: CC0, CC BY 3.0/4.0, OGA-BY, CC BY-SA, GPL. Filter to CC0 or CC BY | CC0: none. CC BY: FAQ example "[asset name] by [author name] licensed [license(s)]: [asset url]" | Plainly allowed for CC0 and CC BY | **[P]** https://opengameart.org/content/faq . Example fit: "5 Chiptunes (Action)" by Juhani Junkala (uploader SubspaceAudio), listed CC0, https://opengameart.org/content/5-chiptunes-action . OGA warns its generated credits files are not guaranteed accurate; the asset's own page is the authority |
| **Free Music Archive** | Per track, mostly Creative Commons. Avoid NC (non-commercial) and ND (no derivatives; FMA treats syncing to moving images as a derivative) variants to keep it simple | Yes for CC BY: title, author, source and licence. FMA's pages disagree on whether CC0 needs credit; credit anyway | Plainly allowed and in fact required: FMA forbids hotlinking and says apps may use its music provided they host it on their own server and follow the CC licence | **[P]** https://freemusicarchive.org/app-developers ; https://freemusicarchive.org/License_Guide ; https://freemusicarchive.org/faq . FMA cannot itself grant rights beyond the track's licence |
| **ccMixter / dig.ccmixter.org** | Per track: CC BY ("free to use, even in commercial projects") or CC BY-NC (non-commercial only). Avoid old "Sampling+" tracks | Yes: in the app or game itself, with a link back and the licence named | Allowed under CC BY. A separate paid royalty-free licence exists for some tracks | **[P]** https://dig.ccmixter.org/licenses ; https://ccmixter.org/how-to-attribute-ccmixter-tracks ; https://ccmixter.org/terms (several pages are old) |
| **Kenney.nl** | CC0 | None (credit to "Kenney.nl" welcome, not mandatory) | Plainly allowed | **[P]** https://kenney.nl/assets/music-jingles . Mostly jingles and sound effects, not full energetic tracks |
| **Pixabay Music** | Pixabay Content License (in its Terms of Service, section 5): irrevocable, worldwide, perpetual, non-exclusive, royalty-free, commercial or not | None ("giving credit is always appreciated") | **Not plainly.** Prohibited: to "sell or distribute Content on a standalone basis", standalone meaning "no creative effort has been applied to the Content and it remains in substantially the same form as it exists on our website". Music as part of a larger creative work is fine. An unmodified MP3 at a public URL, offered in a track picker, sits near that line. Pixabay also reserves the right to change or cancel licences | **[P]** https://pixabay.com/service/license-summary/ ; https://pixabay.com/service/terms/ ; https://pixabay.com/service/faq/ . The summary page says only the full licence is binding; I did not retrieve it whole. Some tracks are registered with Content ID (matters for videos, not for us) |
| **Uppbeat (free plan)** | Uppbeat Basic License. Lists "online games or applications" as permitted media, on platforms or "private websites specifically owned and/or operated by" the licensee | Yes, a "material term" for free users | **Not plainly.** Users "may not redistribute", downloads may not be stockpiled, and previously downloaded content may not be used once a subscription ends. Free plan: 3 downloads a month, non-commercial content | **[P]** https://uppbeat.io/uppbeat-basic-license ; https://uppbeat.io/user-agreement . A subscription-tied licence is a poor fit for files baked into an app |
| **YouTube Audio Library** | YouTube's own terms for the library | Some tracks need credit (CC BY ones) | **Unresolved.** The terms forbid making the files available "separately from videos and other content into which you have incorporated these music files". Whether a web app is such "other content" is not stated, and YouTube says it cannot advise on off-platform use | **[P]** https://support.google.com/youtube/answer/3376882 |
| TeknoAXE, StreamBeats and similar "free for creators" libraries | TeknoAXE is reported as CC BY 4.0; StreamBeats is reported as cleared for streams | Not confirmed | Not confirmed | **[S]** only. Their own licence pages were not retrieved |

Best supported for this purpose, on licence clarity alone: **incompetech (CC BY 4.0)** for a large single-author catalogue with an explicit games answer, and **CC0 packs on OpenGameArt** where no credit is owed at all. Free Music Archive is the widest pool but needs each track's licence checked. boop already carries CC BY 3.0 audio with a per-file `ATTRIBUTION.txt` (`apps/boop/public/kits/launch/ATTRIBUTION.txt`, ADR 0065), so the credit pattern exists in this repo. **[R]**

None of these was auditioned. Whether any of it sounds like NCS-style EDM is a listening task for the owner.

## 6. This repo: what constrains an embed or third-party audio

All **[R]**.

- **No Content-Security-Policy, anywhere.** Searching the repo's source, config, HTML and Dockerfiles for `Content-Security-Policy`, `helmet`, `frame-src`, `media-src`, `connect-src`, `script-src`, `Permissions-Policy`, `X-Frame-Options`, `frame-ancestors` and `http-equiv` finds nothing outside design mockups under `docs/reference/` and `reference/`. `packages/backend-kit/src/server/createAppServer.ts` registers tRPC, `/health`, the app's own routes, `@fastify/static` and the SPA fallback, and sets no security headers. So today nothing would block a YouTube or SoundCloud iframe, a script from their domains, or audio fetched from another origin. Equally, nothing limits them: there is no allowlist to add a provider to, and no existing place where "which third parties may this app talk to" is written down. Headers added at Cloudflare cannot be seen from the repo (human-run infrastructure). **[U]**
- **The estate gate guards documents, not assets.** `docs/adr/0093-estate-gate.md` (status: Proposed) and `packages/backend-kit/src/server/documentGate.ts`: a document request is GET or HEAD, not under `/api`, not `/health`, with no file extension other than `.html`. "Only document requests are gated: assets, tRPC and `/health` are not". The ADR's own summary: "The gate is a door, not a vault. The bundle's assets are deliberately ungated". Two consequences. First, a self-hosted `.mp3` or `.ogg` under the app's static directory is publicly downloadable by anyone who knows the URL, so "private, behind the gate" is not a licence argument for hosting files we have no right to distribute. Second, the gate does nothing to a third-party iframe: the child's browser talks to the provider directly.
- **The gate is off in dev.** `pnpm dev` and `.iwft` tests never run `createAppServer` (`docs/how-to/adding-an-app.md` section 1a), so any embed would behave the same gated or not, and tests would need a fake for it (hard rule 5, fakes over mocks).
- **How a new app gets gated.** `docs/how-to/adding-an-app.md` section 1a: the starter arrives with `documentGate: familyDocumentGateFromEnv(process.env, { publicPaths: [] })`; the gate is on exactly when `FAMILY_ACCOUNT_URL` is set; the app is added to `ESTATE_APPS` in `packages/accounts/src/estateApps.ts` and to `compose.yml`.
- **Nearest privacy decision.** `docs/adr/0057-family-service-legal-gate.md`: the family service is a "supervised household pilot"; before any non-household account exists, counsel sign-off, real terms and privacy text and a safeguarding review must close; "Every future feature that widens data sensitivity ... or widens the cohort must cite this ADR". It is about the family service's own data, not third-party embeds, but it is the only recorded position on children's data, and it rests on the audience being one household.
- **No ADR on third-party requests or embeds.** A search of `docs/adr/` for third-party, tracking, analytics, cookie, GDPR and COPPA finds only ADR 0057 and incidental mentions. Adding a third-party player would be a first, and by the repo's own rule ("Any decision you made is recorded in an ADR") would need one.
- **Existing third-party requests.** `apps/hub/index.html` and `apps/wotd/index.html` load Google Fonts at runtime. `apps/boop/CLAUDE.md` records the opposite as the house rule for newer apps: fonts are self-hosted, "no runtime Google Fonts". No app, template or package contains an `<iframe>` or any YouTube, Spotify or SoundCloud reference.
- **Existing audio precedent.** boop self-hosts recorded samples under `apps/boop/public/kits/launch/sounds/` with `ATTRIBUTION.txt` (CC BY 3.0, ADR 0065). Fleet makes all sound in code and plays nothing before the first tap. The core-clash map lists "A public gallery, accounts, moderation: brings child-privacy duties" as out of scope for this effort (`.scratch/core-clash/map.md`).
- **Architecture fit.** boing is planned as a stateless SPA. An embed is client-only and touches none of the tRPC or Store rules. Self-hosted audio is a static asset. Neither needs a server change.

## What could not be established

- The full, current text of any policy page. Nothing was opened directly (see the limit at the top). The NCS terms page in particular should be read by a person before it is relied on.
- The exact NCS credit block, character for character.
- Whether NCS treats any older tracks differently, or which tracks have been withdrawn.
- Whether NCS would grant a licence, free or paid, for a private family web toy, and what an "indie game licence" costs.
- Whether NCS's YouTube videos have embedding enabled, whether they carry ads, and whether NCS's SoundCloud tracks are embeddable or have ads enabled. All are quick browser checks.
- How NCS would regard an in-game picker of embedded NCS YouTube videos.
- Which cookies and storage `youtube-nocookie.com` and the SoundCloud widget actually set, and which player features YouTube turns off for a self-designated child-directed site.
- Whether a tap on our own Play button lets a scripted `playVideo()` or widget `play()` start sound inside a cross-origin iframe on iOS Safari. Needs a test on the iPhone 15.
- Whether SoundCloud's terms forbid hiding the widget, SoundCloud's and Spotify's UK minimum ages, and the live wording of SoundCloud's "one artist or genre" clause.
- An official Spotify statement of the logged-out 30 second preview rule.
- Any ICO statement on hobby or family-only services under the Children's Code, on who is the controller when a page embeds a third-party player, or on PECR and domestic sites.
- The licence pages of TeknoAXE and StreamBeats, the complete Pixabay Content License, and whether any named alternative has music that sounds right.
- Whether Cloudflare adds response headers in front of the apps.

## What this means for the decision

This section is my reading, kept apart from the findings above.

1. **"Stream NCS music" has exactly one lawful shape without asking NCS: an embedded YouTube player showing NCS's own uploads.** Self-hosting NCS files, hotlinking them, or using the scraper are all outside NCS's terms, and private family use does not bring them inside.
2. **That one shape fights the feature.** A full screen match with a compulsory, uncovered 200 by 200 or larger YouTube rectangle, possible pre-roll adverts, a related-videos end screen and links out to youtube.com is a different thing from "music under the action", and it hands a six-year-old's browsing to Google. It also may not start from our Play button on an iPhone.
3. **If NCS specifically matters, the clean route is to ask NCS.** The licensing form exists for games, and an indie tier exists. A written yes for a non-commercial family toy would make self-hosting possible, with full control and no third party.
4. **If "energetic music in full screen mode" is what matters, self-hosted CC0 or CC BY music gets all of it** (start from the Play tap, volume, mute, nothing on screen, no third-party request, no adverts) at the cost of a credits screen and an afternoon of listening. It matches what boop and Fleet already do and needs no new privacy position.
5. **Spotify is out, and SoundCloud adds risk for little gain** over YouTube.
6. **Either third-party route would be a first for the estate** and should come with an ADR that says how it sits with ADR 0057, plus a decision on a Content-Security-Policy, since today there is none to hold the line.
