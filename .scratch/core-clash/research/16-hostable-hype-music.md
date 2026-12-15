# Music we can host ourselves: what is there beyond NCS

Ticket: `.scratch/core-clash/issues/16-hostable-hype-music.md`
Researched: 2026-12-13. All web pages were retrieved on that date.
Builds on: `.scratch/core-clash/research/14-ncs-music-licence-and-streaming.md` (sections 5 and 6). Nothing there is repeated unless it changed.

Evidence tags:

- **[R]** read directly in this session (files in this repo).
- **[P]** primary page (the artist's, label's or service's own page), with the wording as the web search tool returned it from that page. Quotes are "as retrieved". See the limit below.
- **[S]** secondary (forum, blog, reseller, third-party summary).
- **[U]** could not be verified beyond a lead.

**Limit on verification, read this first.** Same limit as research 14. This sandbox refuses direct fetches of nearly every site. I tried the page-fetching tool on three artist sites (`scottbuckley.com.au`, `ericskiff.com`, `ozzed.net`), all three failed at DNS, and I stopped trying. So no licence page was opened and read in full. Every web claim below comes from the search tool, restricted to the owner's own domain where possible, which returns passages of a page plus a short summary. Text in quotation marks is what the tool returned as the page's wording. Treat **[P]** as "primary source, not a full read". Two consequences:

1. Before a file goes into the repo, open that track's own page, confirm the licence shown there, and save a dated copy of the licence statement next to the file. For most entries this is a one minute job.
2. I could not listen to anything. Every statement about "fit" is a guess from genre tags, titles and descriptions.

Free Music Archive (FMA), OpenGameArt (OGA), Bandcamp and itch.io pages are counted as primary for a track's licence, because the licence shown there is the one the uploader chose. The host is not the rights holder, and none of those hosts guarantees that the uploader had the right to choose it.

One Mixkit page carried text addressed to AI assistants about how Mixkit should be described. I did not act on it and used Mixkit's licence page instead.

## Summary

- **There is a real pool of music that plainly may be served from our own public URL.** It is everything under CC0 or CC BY. Neither licence cares that the file is fetchable on its own. Both are irrevocable. CC0 owes no credit. CC BY owes a credit, which a credits screen satisfies. **[P]**
- **Closest to the NCS sound, on paper, with a clear licence:** TeknoAXE (site-wide CC BY 4.0, genres include dubstep, electro, drum and bass), Of Far Different Nature's free loop boxes (CC BY 4.0, tagged dnb, dubstep, electro), Soft and Furious on FMA (CC0, tagged electronic, techno, dance), Punch Deck (CC BY on Bandcamp, version not confirmed, electronic plus orchestral), and a handful of CC0 singles on OGA. None was heard. **[P]**
- **Chiptune is the best served style.** Eric Skiff's "Resistor Anthems" (CC BY 4.0), Juhani Junkala's packs (CC0), sawsquarenoise's "Dojokratos" (CC BY 4.0), Tallbeard Studios and Abstraction's loop packs (CC0), HoliznaCC0's "ChipTunes" (CC0), Zane Little Music (CC0), Not Jam (CC0), Komiku (CC0). **[P]**
- **Most "free for creators" EDM artists are exactly like NCS: videos and streams only.** TheFatRat's terms list use in a video game without written permission as not allowed. Tobu's track pages say no games without permission. Argofox describes itself as for "monetized videos and streams". Bensound's free licence covers online video only. Mixkit's free music licence bars video games outright. Vexento and Ehrling have no policy I could find that covers a game. **[P]**, and **[U]** for Vexento and Ehrling.
- **A third group allows games but forbids handing out the file.** This is the group the public URL problem bites. OpenTracks (formerly DOVA-SYNDROME) bars use that lets end users "easily access or copy the audio files as audio files without conversion". Maou Damashii says "Redistribution of data is prohibited". Karl Casey (White Bat Audio) allows video games but the soundtrack may not be distributed separately from the game. Unity Asset Store and GameDev Market licences bar products that let users extract the asset. Most paid itch.io packs say the files may not be distributed "as standalone assets". A bare `.mp3` at a public URL is at best arguable under all of these. **[P]**
- **Paid packs are cheap but carry that same clause.** itch.io EDM, synthwave and chiptune packs run from about $2 to $15 a pack as retrieved, Unity Asset Store music packs from about $5 to $80. **[P]**
- **Subscription libraries are a poor fit.** Games and apps sit on business tiers (Epidemic Sound, Uppbeat) or are unclear (Artlist, Soundstripe). What survives cancelling is the project already published, never the right to keep using the download in something new. None addresses a file at a public URL. **[P]**
- **Generator services split.** Suno: free plan output belongs to Suno and is non-commercial only; paid plan output is treated as yours, including after cancelling, with no promise that copyright exists. Udio: as retrieved, no downloads at all and personal use only, which rules it out. Stable Audio says even its free plan allows use in games and apps. AIVA: free plan is non-commercial with credit, Pro gives you the copyright. **[P]**, dates of some pages uncertain.
- **NCS publishes no price and no turnaround** for a licensing enquiry or for the indie game licence. **[P]**
- **Non-commercial-only items are marked NC where they appear.** None of the shortlist depends on an NC licence.

## 1. The three kinds of permission, and why the public URL matters

Research 14, section 6, established that the estate gate guards HTML documents only and that static assets are publicly fetchable by URL. **[R]** (carried from 14). So whatever boing plays, anyone with the URL can download.

Against that fact, every source in this file falls into one of three kinds:

| Kind | What it says about the file itself | Serving it from our public URL | Can it be withdrawn |
|---|---|---|---|
| **CC0 1.0** | Copyright waived. Any use, no conditions | Plainly allowed | No. The CC0 legal code says the waiver is not subject to "revocation, rescission, cancellation, termination" **[P]** |
| **CC BY (3.0 or 4.0)** | Copy and redistribute in any medium, with credit | Plainly allowed, with credit | No. The CC FAQ says CC licences "are not revocable". The licence ends only for someone who breaks it. Under 4.0 it is reinstated if the breach is fixed within 30 days; 3.0 has no automatic reinstatement **[P]** |
| **Own terms** ("free for games", pack licences, subscriptions) | Usually: use it inside your product, do not redistribute the file | Arguable or barred, source by source | Usually yes, or not stated. The page can change |

Sources for the CC rows: https://creativecommons.org/faq/ ; https://creativecommons.org/publicdomain/zero/1.0/legalcode.en . **[P]**

Two Creative Commons variants need a note.

- **ShareAlike (CC BY-SA).** Hosting the file is as free as under CC BY. The open question is whether the game becomes an "adaptation" that must itself be shared under BY-SA. The CC FAQ says that "synching music in timed relation with a moving image is always considered an adaptation", and that putting works together in a collection is not. **[P]** Background music in a game sits between those two statements. Arguable. Ozzed and a few others below use BY-SA.
- **NonCommercial (NC).** boing is non-commercial today, so an NC licence would cover it today. It would stop covering it if the estate ever took money or adverts. I mark NC items and keep them off the shortlist.

Credit under CC BY: title, author, source and licence (FMA's guide, research 14). Where the credit must appear is set by each artist's own wording in the tables below. The CC BY 4.0 legal code lets attribution be given in any reasonable manner for the medium; I state that from memory of the legal code and did not retrieve the clause.

## 2. Artists and labels near the NCS sound (question A)

"Public URL" means: may a web game serve the unmodified file from its own public address.

### 2a. Clear licence, plainly allowed

| Source | Licence | Public URL | Credit and where | Revocable | Cost | Page and notes |
|---|---|---|---|---|---|---|
| **TeknoAXE** | CC BY 4.0. Site footer and track pages: "This work is licensed under a Creative Commons Attribution 4.0 International License". Stems and remixes are CC BY-SA 4.0 | Plainly allowed | Yes. No in-game wording retrieved, so standard CC BY credit on a credits screen | No (CC) | Free | **[P]** https://teknoaxe.com/Home.php . Genre list on the home page: "Techno Dubstep Electro Drum and Bass Breakbeats Downtempo Urban". Nothing game-specific on the site, and nothing needed under CC BY. On paper the nearest free match to NCS |
| **Of Far Different Nature** | CC BY 4.0. Profile: "all free assets I offer here on itch.io are licensed under CC BY 4.0". Some single tracks on OGA are CC0 | Plainly allowed | Yes. Artist's suggested line: "Music: 'Track name' by Of Far Different Nature" with a link to the Bandcamp page | No (CC) | Free | **[P]** https://fardifferent.itch.io/loops ; OGA pages. Four "Loop Boxes", over 50 loops, tagged dnb, dubstep, electro, orchestral. Files are OGG loops made for games |
| **Soft and Furious** (FMA) | CC0 1.0 on the albums and tracks retrieved | Plainly allowed | None | No (CC0) | Free | **[P]** https://freemusicarchive.org/music/Soft_and_Furious/Dancing_in_the_closet (tagged Electronic, Techno, Dance, Synth Pop); `/Fluid` also CC0. "Shine Burst" licence not shown in retrieval **[U]** |
| **Punch Deck** | CC BY. Bandcamp: "My music has a creative commons attribution license". Track pages show "some rights reserved" with licence name "attribution". **Version not confirmed** (a third party reports Bandcamp's CC links point at 3.0 **[S]**) | Plainly allowed | Yes. For YouTube he asks for "Punch Deck" and a song link in the description. For games, a credits line; he has said "music by Punch Deck" is enough **[S]** | No (CC) | Free | **[P]** https://punchdeck.bandcamp.com/ ; **[S]** for his forum replies. Tags retrieved are "electronic" and "orchestral", one track adds "rock". More cinematic than club |
| **Kevin MacLeod, incompetech** | CC BY 4.0 (research 14) | Plainly allowed | Yes, on a credits screen (research 14) | No (CC) | Free. Paid no-credit licence exists | **[P]** New here: track pages confirmed as CC BY 4.0 for "Electrodoodle" (Electronica, "Bouncy, Uplifting", 120 bpm), "8bit Dungeon Boss", "Monkeys Spinning Monkeys", "Fluffing a Duck". The "All the Music" download states CC BY 4.0 "is the license that covers the music" |
| **Alexander Nakarada, CreatorChords** | CC BY 4.0: "royalty-free and licensed under Creative Commons Attribution 4.0 International" unless an extended licence is bought | Plainly allowed | Yes. Template on each track page: song name, artist, creatorchords.com link, CC BY 4.0 link. Written for a "description of your project" | No (CC) | Free. "Personal" no-credit licence $20 a track, covering "websites, games, commercial projects"; Enterprise $995 | **[P]** https://creatorchords.com/licensing-info/ . Mostly cinematic, fantasy and folk. The electronic tracks retrieved were slow. Weak fit for hype. Tracks are in YouTube Content ID, which matters only if match videos are uploaded |
| **Scott Buckley** | CC BY 4.0 "(unless stated otherwise)" | Allowed under CC BY 4.0. His pages add wishes that do not describe us: no resale "in isolation", no upload to streaming services or stores | Yes. Track title, "by Scott Buckley", "released under CC-BY 4.0", site address. "If you cannot provide an attribution ... the CC BY license does not apply" and a paid licence is needed | No (CC) | Free. Paid licences per project | **[P]** https://www.scottbuckley.com.au/library/using-this-music/ ; `/library/licensing/` . Orchestral and cinematic. Not an NCS-style catalogue. Included because it was on the lead list |
| **Alex Morgan** (FMA) | CC BY 4.0 on "Electronic & Dance, Vol. 2" and a synthwave and house mixes release | Plainly allowed | Yes: "credit Alex Morgan" | No (CC) | Free | **[P]** https://freemusicarchive.org/music/alex-morgan/electronic-dance-vol-2 . Uploaded in 2026. Who this is and how the music was made is unknown to me **[U]** |

### 2b. "Free for creators" that does not cover a game or web app

| Source | What its own page says | Game or web app | Page |
|---|---|---|---|
| **TheFatRat** | Free on YouTube with credit. The "not allowed" list includes: "Use the music in your video game, advertisement, movie or any other commercial product without written permission or a license from us". The binding licence covers master recordings in user-made YouTube videos only; "Any other kinds of use ... are expressly reserved" | **Barred** without written permission | **[P]** https://www.thefatrat.com/terms-and-conditions |
| **Tobu** | Terms are per track on tobu.io. "Limitless": YouTube and Twitch with credit; "You cannot use this track on TV, commercials or games without permission". Other track pages only say to read the usage rights | **Barred** without permission on the page retrieved. Paid sync licences are sold through Synchedin and RouteNote **[S]** | **[P]** https://tobu.io/Limitless/download |
| **Argofox** | "a record label releasing royalty free music for creators to use in monetized videos and streams in exchange for credit" | **Not covered** by anything retrieved. The argofox.com page in the index is about seven years old | **[P]** https://argofox.com/ and its SoundCloud profile. No licence page found **[U]** |
| **Vexento** | No official policy page found. One YouTube upload's description says free in YouTube videos with credit and to contact the artist for any use outside YouTube. I could not confirm that upload is his own channel. RouteNote sells licences to his catalogue for "games, and more" | **Not covered.** Treat as needing a licence | **[S]** and **[U]** |
| **Ehrling** | Nothing found from the artist | **Not established** | **[U]** |
| **Bensound** | Free licence covers a project "as part of an online video or live video streaming". The free licence is revocable. A paid per-track Professional licence covers "one track for background music for a video game, application, software (non audio only)" | **Barred** on the free licence. Paid route exists | **[P]** https://www.bensound.com/terms-and-conditions ; `/faq` |
| **Mixkit** | Free music licence: "you're not allowed to use them in CDs or DVDs, video games or tv or radio broadcast" | **Barred** | **[P]** https://mixkit.co/license/ |
| **StreamBeats** | Own terms not retrieved | **Not established** | **[U]** |

Carried from research 14 and unchanged: Pixabay ("standalone" clause), Uppbeat free plan, YouTube Audio Library. All "not plainly".

### 2c. Allows games, on its own terms, with a wrinkle

| Source | Own terms | Public URL | Credit and where | Revocable | Cost | Page |
|---|---|---|---|---|---|---|
| **HeatleyBros** ("Free Video Game Music") | Bandcamp FAQ, on use in games: "Yes, but you MUST credit with an in-game link, see Retro Bowl as perfect example, email me at heatleybros@gmail.com". Album pages say the only rule is a channel or song link. Bandcamp's licence field says "all rights reserved" | **Arguable.** Use in a game is invited. Nothing retrieved speaks to redistributing the file. A linked licence page was not retrieved | An in-game link | Not stated. It is a statement on a page, not a licence text | Free | **[P]** https://heatleybros.bandcamp.com/ . Whether the email is a condition or an invitation is not clear from the passage |
| **Karl Casey, White Bat Audio** | FAQ lists "films, animations, YouTube videos, live streams, video games and podcasts". No sampling, no re-release. If used in a film or game, the soundtrack cannot be sold or distributed separately from it | **Arguable.** A file at a public URL is "distributed separately" in a literal sense, though the clause is aimed at soundtrack releases | "Music by Karl Casey @ White Bat Audio" | Not stated | Free | **[P]** https://whitebataudio.com/faq/ ; https://karlcasey.bandcamp.com/ . Synthwave and dark synth. Bandcamp licence fields vary by release. Users report YouTube claims when the credit is missing **[S]** |
| **Maou Damashii** (Koichi Morita) | "Free for personal and commercial use! You do not need to ask my permission to use it." "Editing is OK." "Redistribution of data is prohibited. The sale of music data by itself is prohibited." Not Creative Commons. Also bars AI training | **Arguable, leaning barred.** A plain public file is redistribution of the data in the ordinary sense | English page: credit "Music: Koichi Morita Music". Japanese page: credit welcome, not required. The two disagree | Not stated | Free | **[P]** https://maou.audio/rule-en/ ; https://maou.audio/rule/ . Large Japanese free BGM catalogue. Games are named only on the Japanese pages |
| **OpenTracks** (was DOVA-SYNDROME until 15 September 2026, as retrieved) | Free for games and apps, paid or free, commercial or not. No credit required. Prohibited: distributing the audio; use "in a way that allows end users to easily access or copy the audio files as audio files without conversion"; apps whose main purpose is playing the audio | **Barred as we would build it.** The clause describes a bare `.mp3` URL almost word for word | None required, welcome | Terms were revised in 2026, so they do change | Free | **[P]** https://dova-s.jp/en/contents/license ; https://dova-s.jp/en/help/articles/license-prohibitions/ . About 19,000 tracks. A pity, because the catalogue is huge |
| **Soundimage.org** (Eric Matyas) | "exactly the same as CC by Attribution 4.0 with one restriction": no obscene or pornographic media. Commercial use fine | **Plainly allowed** (CC BY 4.0 terms plus a restriction that does not touch us) | "you are required to credit me in your actual game". A store page or video description is "not sufficient" | Modelled on CC; treat as not revocable but I did not read the full text | Free. $30 a track to drop the credit | **[P]** https://soundimage.org/sample-page/ ; `/attribution-info/` . Has "Chiptunes", "Looping Music", "Sci-Fi" sections. Listed here because it is an own-terms licence, but it belongs with 2a in practice |
| **Patrick de Arteaga** | Free music under "Creative Commons" with attribution; version not retrieved. Commercial use allowed "as long as the music is part of an audiovisual project". One track page says credit is not required, which contradicts the rest | **Arguable** until the licence version is read | Credit the site or his name in the project credits | Not established | Free. Paid Pro licence drops the credit | **[P]** https://patrickdearteaga.com/en/licensing/ . Has chiptune and action sections |

## 3. Chiptune and other styles for the four themes (question B)

All free. "Public URL" is plainly allowed for every CC0 and CC BY row.

| Source | Licence | Credit | Style from tags | Page |
|---|---|---|---|---|
| **Eric Skiff, "Resistor Anthems"** | CC BY 4.0. His site: "all songs are released under the Creative Commons Attribution 4.0 (CC-BY) license" and "You are free to use this 8bit music in your products free of charge, as long as you provide attribution". FMA lists the album as CC BY | Yes, with a link back to his music page. He also asks to be told, which is a request, not a condition | Chiptune | **[P]** https://ericskiff.com/music/ ; https://freemusicarchive.org/music/Eric_Skiff/Resistor_Anthems |
| **Juhani Junkala (SubspaceAudio)** | CC0 on "5 Chiptunes (Action)" (research 14), "4 Chiptunes (Adventure)", JRPG packs 1 to 5, "Boss Battle Music" | None | Chiptune, NES, C64, Amiga tags; also orchestral | **[P]** https://opengameart.org/content/5-chiptunes-action ; `/content/4-chiptunes-adventure` . A remix page that mixes his CC0 tracks with others is CC BY 4.0, so use his own pages |
| **sawsquarenoise** | "Dojokratos" tracks: CC BY 4.0. "RottenMage SpaceJacked OST" and "Towel Defence OST": CC BY, version not shown. **"OverHeated Alfa 0.2 OST" is CC BY-NC-SA 4.0 (NC, avoid)** | Yes | Chiptune, game soundtrack (stage and boss themes) | **[P]** https://freemusicarchive.org/music/sawsquarenoise/dojokratos |
| **Tallbeard Studios and Abstraction** | CC0. "Abstraction Music and Tallbeard Studios has waived all copyright and related or neighboring rights to the music contained in this asset pack" | None. If you credit, use "Abstraction". They say they do not endorse use for NFTs, AI training or "direct resale of unmodified assets". That is a wish, not a condition, and we resell nothing | 24 chiptune loops ("Three Red Hearts"); a bundle of over 200 loops in mixed styles | **[P]** https://tallbeard.itch.io/three-red-hearts-prepare-to-dev ; https://tallbeard.itch.io/music-loop-bundle |
| **HoliznaCC0** | CC0 1.0 on "ChipTunes" (14 tracks), "Amethyst - Chiptunes!", "Ruby - Chiptunes", "A Synth Wave Christmas Special". On OGA as Holizna: "Retro Wave (Collection)", CC0 | None | Chiptune; retro wave; much of the rest is lo-fi and calm | **[P]** https://freemusicarchive.org/music/holiznacc0/chiptunes ; https://opengameart.org/content/retro-wave-collection |
| **Zane Little Music** | CC0 on every OGA page retrieved. "this song (and everything else I make) is royalty-free!" | None | Chiptune and "digital fusion", tagged energetic, heroic | **[P]** https://opengameart.org/content/electronic-outlaw ; `/content/it-takes-a-hero` ; `/content/rhythm-factory` |
| **Not Jam** | CC0 1.0 on "Not Jam Music Pack" and "Pack 2" | None | Chiptune, Game Boy style, lo-fi | **[P]** https://not-jam.itch.io/not-jam-music-pack |
| **Komiku** | CC0 1.0 on every FMA track retrieved | None | Chiptune, techno, rock, folk. One album is tagged "kid-friendly". Many "Boss" and "Battle Theme" tracks | **[P]** https://freemusicarchive.org/music/Komiku/ |
| **Loyalty Freak Music** | CC0 1.0 on "POSITIVE ATTITUDE !", "MELODIES WITH A BEAT", "TO CHILL AND STAY AWAKE", "WITCHY, BATTY, SPOOKY". Licence not shown in retrieval for "ROBOT DANCE", "ROLLER DISCO DANCE DANCE", "HYPER METAL" **[U]** | None | Artist page: "utilitarian music for your video projects, videogame ... or whatever" | **[P]** https://freemusicarchive.org/music/Loyalty_Freak_Music/ |
| **Rolemusic** | CC BY. Track pages vary: some say "Attribution" with no version, some "Attribution 3.0 International" | Yes | Chiptune, ZX Spectrum | **[P]** https://freemusicarchive.org/music/Rolemusic/ |
| **Visager** | "Songs From An Unmade World": CC BY, version not shown. **"Songs from an Unmade Forest World (Loops)" is CC BY-SA 4.0** | Yes | Chiptune, soundtrack | **[P]** https://freemusicarchive.org/music/Visager/Songs_From_An_Unmade_World |
| **Ozzed** | CC BY-SA on the album page retrieved, version not shown. "Most of my music is licensed under Creative Commons, so it's free to use and to modify as long as I am credited ... preferably with a link to my website". Some albums are not CC at all | Yes. ShareAlike question from section 1 applies | 8-bit chiptune | **[P]** https://ozzed.net/music/ |
| **Arkeia** (was Retro Indie Josh) | "FREE Music Pack 1: Electronic": CC BY 4.0 on the pack page. The artist's profile says the packs are CC BY-SA 4.0. The two disagree | Yes, fixed text: "Contains music ©2026 Arkeia (https://arkeiamusic.itch.io/)" plus the licence name | Electronic, chiptune, DOS and AdLib packs | **[P]** https://arkeiamusic.itch.io/free-music-pack-1 |
| **OGA singles** | CC0: "Black Diamond" by Joth (143 BPM drum and bass), "Bouncer" by Of Far Different Nature (electro, hardstyle), "Menu Loop" by Umplix (dubstep), "Long Road" by oglsdl (synthwave). CC BY 3.0: "Zodik - Future Travel" (outrun) | None for CC0 | As listed | **[P]** https://opengameart.org/content/black-diamond ; `/content/bouncer-0` ; `/content/menu-loop-0` ; `/content/long-road` |

Kevin MacLeod, Soundimage.org and HeatleyBros (section 2) also have 8-bit material.

## 4. Packs sold once with a game licence (question C)

There is no single "itch.io licence". Each seller writes their own terms on the product page. Unity Asset Store and GameDev Market have a store-wide licence.

| Example | Price as retrieved | Licence wording as retrieved | Public URL | Page |
|---|---|---|---|---|
| **Tomality**, "Electro Dance Music Pack Vol. 1", "Synthwave Dreams", "Retro and Chiptune" (itch.io) | $6 to $14 minimum a pack. All 24 packs for $125. The two price figures on some pages conflict | "royalty-free for both personal and commercial projects (games, videos, etc.)". "you cannot resell or distribute these files as standalone assets, even if modified". No Content ID registration, no upload to streaming platforms as your own | **Arguable.** We do not offer the files, but they are fetchable unmodified | **[P]** https://tomality.itch.io/electro-dance-music-pack-1 |
| **moodfrog**, "Main Stage Vol 1 - EDM Game Music Pack" (itch.io) | $2 minimum. 100 packs for $20 | "simple royalty-free license", unlimited personal and commercial projects, "no attribution required". Redistribution wording not retrieved | **Not established** | **[P]** https://moodfrog.itch.io/main-stage-vol-1-edm . 19 tracks a pack and 100 packs at this price make me suspect generated music. That is a guess, not a finding **[U]** |
| **ELV Games**, "Electronic Game Music Bundle" (itch.io) | Not retrieved | Commercial use allowed, credit required, no reselling "even if modified", no crypto or NFT projects | **Arguable** | **[P]** https://elvgames.itch.io/electronic-game-music-bundle |
| **Not Jam**, "NJ Mix #01" (itch.io) | $2 minimum | CC0 | **Plainly allowed.** A paid pack can still be CC0 | **[P]** https://not-jam.itch.io/nj-mix-01 |
| **Unity Asset Store** music packs | About $5 to $80: "Electronic Music Songpack" $4.99, "Ultimate EDM Game Music" $15, "EDM Gaming Music X" $19.99, "EDM Music Pack" $80 | Standard EULA: the asset is licensed as "an embedded component" of a Licensed Product. The EULA FAQ says an asset is not "incorporated" if the product "is designed to allow your end users to extract or download assets separately" | **Arguable, leaning barred.** A public file URL lets anyone download the asset separately. Whether our app is "designed to" is the argument | **[P]** https://unity.com/legal/as-terms ; https://assetstore.unity.com/browse/eula-faq . That the assets may be used outside the Unity engine is forum opinion only **[S]** |
| **GameDev Market** (also the source of several Humble bundles **[S]**) | Not retrieved | Pro Licence: use in commercial or non-commercial "Media Products", unlimited projects. Not allowed: "Sell, share or redistribute the asset or Derivative Works outside of the Media Product", or let a user extract it | **Arguable, leaning barred** | **[P]** https://www.gamedevmarket.net/terms-conditions |
| **Humble Bundle** game music bundles | Not retrieved | Each bundle has its own licence page. Third-party write-ups describe "use in any media work, do not resell outside your projects" | **Not established** | **[S]** only |

Reading across them: a one-off pack costs little, needs no credit in most cases, and is licensed for use inside a game. Almost all of them forbid passing the file on by itself. For a native game that is no obstacle. For a web game whose audio is a plain static file it is the one clause that matters, and no seller's page that I retrieved says how they see it. A seller could be asked. Several answer questions in their itch.io comments.

Some itch.io music listings say on the page that they are AI-assisted (for example the "li1554307768" packs). **[P]**

## 5. Subscription libraries (question D)

| Library | Games or apps | After cancelling | Page |
|---|---|---|---|
| **Epidemic Sound** | Not on the Creator, Pro or Pro Plus plans. The Business Plus and Enterprise plans cover "up to 3 mobile apps and 3 games" (from its sound effects FAQ; an old pricing page words it differently) | "all content published while the subscription was active remains cleared". New content is not covered | **[P]** https://help.epidemicsound.com/hc/en-us/articles/26254650213266 ; https://www.epidemicsound.com/sound-effects/ |
| **Artlist** | Unclear. One licence page lists "Games (background only)" and "Apps (background only)". A Pro licence PDF puts apps, software and games under custom coverage. The Enterprise agreement is where it points for embedding assets in products | Projects published while subscribed stay licensed. Assets "cannot be used in new projects" afterwards | **[P]** https://help.artlist.io/hc/en-us/articles/29490991524253 . The pages disagree with each other |
| **Soundstripe** | "Apps / Video Games" appears as a distribution coverage category, so it depends on the plan | Projects licensed while subscribed stay licensed "permanently". No new projects | **[P]** https://www.soundstripe.com/knowledge/cancellation/licenses-after-cancellation |
| **Uppbeat** | The Business and Team licence permits "web-based games or applications", free or paid. Its blog says Pro and Business cover online games or apps on the licensee's own websites. The free plan is non-commercial (**NC**) with credit (research 14) | Use that was first published during the term may continue. Downloads may not be stockpiled or used after the subscription ends. Users "may not redistribute" | **[P]** https://uppbeat.io/user-agreement ; https://uppbeat.io/uppbeat-business-team-license |

None of these pages, as retrieved, says whether a web game may serve the track as a plain file. All of them forbid redistribution in general terms. A game that keeps changing also raises a question none of them answers: is each new build a "new project". For a toy that will be edited for years, a licence that depends on a running subscription is the wrong shape.

## 6. Generator services (question E)

| Service | Free plan | Paid plan | Ownership caveats | Page |
|---|---|---|---|---|
| **Suno** | Suno keeps ownership. Personal, non-commercial use only (**NC**). From 3 September 2026: "Up to 7 total (lifetime) trial downloads for personal, non-commercial use only" | Pro is about $10 a month ($8 billed yearly) with 20 downloads a month; Premier about $30 with 60. "you are considered the owner of the song" and keep commercial rights "even if you end your subscription". Help centre lists "film, tv, or video games" as uses. Apps are not named | Terms: Suno "makes no representation or warranty to you that any copyright will vest in any Output". Commercial use only of output downloaded through an approved channel. Subscribing does not upgrade songs made on the free plan. Suno itself says wholly AI-made music may not be protected by copyright in the US | **[P]** https://suno.com/terms-of-service (shown as revised 10 August 2026) ; https://help.suno.com/en/articles/2416769 ; https://suno.com/pricing |
| **Udio** | As retrieved: output "solely for your personal and non-commercial purposes, provided that you may not download any copies of your Output from the App for any purpose" | Same download bar, as retrieved. Downloads were disabled after the Universal Music partnership of 29 October 2025 | "the Company and/or its licensors own all right, title and interest in ... the Output" | **[P]** https://www.udio.com/terms-of-service ; https://help.udio.com/en/articles/12683565 . The pages retrieved may be a year old and describe "transition" terms. If still true, Udio cannot be self-hosted at all |
| **Stable Audio** | Its knowledge base says commercial use is permitted on the Free plan, and that tracks may be used "as background music or other audio assets in video games, mobile apps, and software projects" | Same, with more generation | Stability assigns its rights "(if any)" in the output. Output is provided as is. No indemnity below Enterprise | **[P]** https://kb.stability.ai/knowledge-base/stable-audio-commerical-and-usage-licensing . Several of the clearest lines are from Stability's own explainer pages, not the legal text |
| **AIVA** | Non-commercial only (**NC**), AIVA owns the copyright, credit to AIVA required | Standard: monetisation only on YouTube, Twitch, TikTok, Instagram. Pro (about €33 a month billed yearly, figure may be old): "The copyright of the tracks you created is owned by YOU", any use, kept after cancelling | Pro is limited to individuals and small businesses | **[P]** https://www.aiva.ai/legal/1 ; https://aiva.crisp.help/ . Some pages are several years old |

Common to all four: the terms belong to the service and have changed more than once in the last two years. Where the service "assigns" you the output, what you receive may not be a copyright at all. That does not stop boing using the file. It means nobody could stop someone else copying it, and the only record of your right is the terms as they stood on the day. Keep a dated copy.

## 7. NCS licensing enquiry (question F)

Checked quickly, as asked. **[P]** https://ncs.io/licensing ; https://ncs.io/help

- No price is published. Quotes are made per project: what, which songs, where, how long, budget, and "when you need it".
- No response time is stated. "our team reviews it and comes back with a quote".
- A small or unreleased game "may fit the indie game licence, which asks only your budget and the basics".
- "A licensing enquiry or a shortlist is a request, not a licence. Nothing is licensed until we both agree it in writing."

## 8. Shortlist to listen to

I could not listen to any of this. "Fit" is a guess from genre tags, titles and descriptions. Each entry has its own licence statement behind it, with the tag showing how it was seen. Every entry here is CC0 or CC BY, so serving the file from our own URL is plainly allowed.

**Pixels**

1. **Eric Skiff, "Resistor Anthems"** (start with "Underclocked (underunderclocked mix)", "A Night Of Dizzy Spells", "Chibi Ninja", "We're the Resistors"). CC BY 4.0. https://ericskiff.com/music/ and https://freemusicarchive.org/music/Eric_Skiff/Resistor_Anthems **[P]**
2. **Juhani Junkala, "5 Chiptunes (Action)"**. CC0. https://opengameart.org/content/5-chiptunes-action **[P]**
3. **sawsquarenoise, "Dojokratos"** ("Stage 1", "Stage 2", "Stage 3", "Boss Theme"). CC BY 4.0. https://freemusicarchive.org/music/sawsquarenoise/dojokratos **[P]**
4. **Tallbeard Studios and Abstraction, "FREE Chiptune Music Loops" (Three Red Hearts)**, 24 loops. CC0. https://tallbeard.itch.io/three-red-hearts-prepare-to-dev **[P]**
5. **Zane Little Music, "Electronic Outlaw" and "It Takes A Hero"**. CC0. https://opengameart.org/content/electronic-outlaw ; https://opengameart.org/content/it-takes-a-hero **[P]**
6. **HoliznaCC0, "ChipTunes"** (14 tracks, including "Level 1", "Level 2", "ICE temple"). CC0. https://freemusicarchive.org/music/holiznacc0/chiptunes **[P]**
7. **Kevin MacLeod, "8bit Dungeon Boss"**. CC BY 4.0. https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1200067 **[P]**

**Neon** (and the nearest things to the NCS sound)

8. **TeknoAXE**, the Dubstep, Electro and Drum and Bass genre pages. Titles retrieved from the dubstep listing: "Chiptune Does Dubstep" (may suit pixels too), "Speeding to Paradise", "Take Me to the Skies"; also "Rainy Day Dance Party". CC BY 4.0. https://teknoaxe.com/Home.php **[P]** I did not match each title to its own page URL.
9. **Of Far Different Nature, "Free Music Loop Bundle"** (Loop Boxes 1 to 4; "LOOP BOX #2" is described as heavy bass music for action and racing). CC BY 4.0. https://fardifferent.itch.io/loops **[P]**
10. **Of Far Different Nature, "Bouncer"** (electro, hardstyle). CC0. https://opengameart.org/content/bouncer-0 **[P]**
11. **Soft and Furious, "Dancing in the closet"** (start with "Rumbling Roof", "D D D Dancing") and **"Fluid"** (has a track called "Hardwave"). CC0. https://freemusicarchive.org/music/Soft_and_Furious/Dancing_in_the_closet **[P]**
12. **Joth, "Black Diamond"** (143 BPM drum and bass loop, described as wintery). CC0. https://opengameart.org/content/black-diamond **[P]** Not the HeatleyBros track of the same name.
13. **Holizna, "Retro Wave (Collection)"**. CC0. https://opengameart.org/content/retro-wave-collection **[P]**
14. **Punch Deck** (start with "Chrome Funk", "I Can't Stop", "Flow State", "By Force"). CC BY, version to confirm on the track page. https://punchdeck.bandcamp.com/ **[P]**
15. **Arkeia, "FREE Music Pack 1: Electronic"** (five tracks). CC BY 4.0 on the pack page; fixed credit text. https://arkeiamusic.itch.io/free-music-pack-1 **[P]**

**Toy box**

16. **Komiku, "Captain Glouglou's Incredible Week Soundtrack"**, tagged chiptune, electronic soundtrack and kid-friendly. CC0. https://freemusicarchive.org/music/Komiku/Captain_Glouglous_Incredible_Week_Soundtrack/ **[P]** For more push, Komiku's boss tracks: "Boss 1 : The first challenge" (ULTRA PERSON VOL1), "Battle Theme" (It's time for adventure! vol 2). CC0.
17. **Kevin MacLeod, "Electrodoodle"** (Electronica, "Bouncy, Uplifting", 120 bpm). CC BY 4.0. https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1200079 **[P]**
18. **Loyalty Freak Music, "POSITIVE ATTITUDE !"** (tracks "Go to the Picnic", "Yippee !"). CC0. https://freemusicarchive.org/music/Loyalty_Freak_Music/ **[P]**

**Cardboard and paper**

19. **Komiku, "Poupi's incredible adventures!"**, tagged folk soundtrack and chiptune. CC0. https://freemusicarchive.org/music/Komiku/Poupis_incredible_adventures_/ **[P]**
20. **Kevin MacLeod, "Monkeys Spinning Monkeys" and "Fluffing a Duck"** (comedic, light). CC BY 4.0. https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1400011 ; `?isrc=USUAN1100768` **[P]** These two are very widely used online, so they may sound over-familiar.

This theme has the weakest candidates. I found nothing tagged as hand-made, acoustic and energetic at once.

**Any theme, large pools to browse**

- **Tallbeard Studios and Abstraction, "FREE Music Loop Bundle"**, over 200 loops. CC0. https://tallbeard.itch.io/music-loop-bundle **[P]**
- **Soundimage.org**, "Chiptunes", "Looping Music" and "Sci-Fi" pages. CC BY 4.0 terms with a credit inside the game. https://soundimage.org/ **[P]**

### Leads, licence not confirmed or not clean

- **Kevin MacLeod**: "Blip Stream", "Cyborg Ninja", "Neon Laser Horizon", "Itty Bitty 8 Bit", "Latin Industries", "Pixel Peeker Polka", "Run Amok". All appear in incompetech's own lists, and the site says CC BY 4.0 covers the whole download. Their individual pages were not retrieved. "Pixelland", "Cipher", "Voltaic" and "Rocket Power" were not found at all. **[U]**
- **Loyalty Freak Music**: "ROBOT DANCE", "ROLLER DISCO DANCE DANCE", "HYPER METAL". Albums exist on FMA; licence not shown in retrieval. **Soft and Furious, "Shine Burst"**: same. **[U]**
- **HeatleyBros** ("8 Bit Hero", "Challenge Accepted", "8 Bit Winter"): own terms, in-game link required, redistribution not addressed, licence page not retrieved. Worth an email if the kids love it. **[P]** for the FAQ, **[U]** for the rest.
- **Karl Casey, White Bat Audio**: synthwave for neon, own terms, games allowed, the separate-distribution clause is arguable for a public file. Some of the catalogue is horror-flavoured by title. **[P]**
- **Rolemusic**, **Visager** ("Songs From An Unmade World"): CC BY, version to confirm per track. **Ozzed**, **Visager's "Forest World" loops**: CC BY-SA, ShareAlike question open. **[P]**
- **Patrick de Arteaga** ("Chiptronical" and the chiptune section): Creative Commons with attribution, version not retrieved. **[U]**
- **Alex Morgan** on FMA ("Neon Synthwave Drive With Loud Bright Mix" in "Electronic & Dance, Vol. 2"): CC BY 4.0 shown, origin of the music unknown. **1000 Handz**, "CC BY: FREE TO USE - Synthwave Instrumentals": CC BY shown, tagged ambient. **[P]** for the licence label, **[U]** for everything else.
- **Alexander Nakarada, "Ascendant"** (cinematic, 138 BPM): licence is confirmed CC BY 4.0, fit is doubtful.
- **VOiD1 Gaming, "FREE EDM Music Pack"** (itch.io): says usable in games, commercial or not; its licence PDF was not seen. **[U]**
- **Tomality** paid packs (electro dance, electro house, synthwave, chiptune): right style by title, "standalone assets" clause to resolve with the seller first. **[P]**
- **Maou Damashii**, **OpenTracks**: big Japanese catalogues, free for games, both forbid redistributing the data. Not usable as plain public files on their terms as retrieved. **[P]**
- **Vexento, Ehrling, Argofox, StreamBeats**: no terms found that cover a game. **[U]**

## What could not be established

- The full text of any licence page. Nothing was opened directly.
- How any of it sounds, how long the tracks are, and whether they loop cleanly.
- The Creative Commons version for Punch Deck, Rolemusic, Visager, Ozzed, Patrick de Arteaga, and sawsquarenoise's albums other than "Dojokratos".
- Whether each uploader on FMA, OGA, Bandcamp and itch.io is the real rights holder. The hosts do not guarantee it. This matters most for accounts I could learn nothing about (Alex Morgan, 1000 Handz, the cheap bulk packs).
- Which itch.io packs are machine-generated, beyond those that say so.
- The exact page URL for each TeknoAXE title, and whether any TeknoAXE track is an exception to the site-wide notice.
- The licence page HeatleyBros links to, and whether an email is required before use.
- Whether any seller of a "no standalone redistribution" pack, or Unity, or GameDev Market, regards a static audio file in a web game as a breach. No page says. Only asking would settle it.
- Whether ShareAlike reaches a game that plays a BY-SA track as background music. Creative Commons' FAQ does not address games.
- Vexento's, Ehrling's, Argofox's and StreamBeats's own terms.
- Humble Bundle licence texts and prices, and GameDev Market prices.
- The current state of Udio's terms, and whether Suno's help centre wording ("film, tv, or video games") extends to a web app.
- Any NCS price or turnaround.
- The clause in CC BY 4.0 on how attribution may be given. I stated it from memory.

## What this means for the decision

This section is my reading, kept apart from the findings above.

1. **Stay inside CC0 and CC BY and the public URL stops being a question.** Those two licences are the only ones found that plainly allow an unmodified file at a public address, cannot be withdrawn, and cost nothing. There is enough in that pool to fill a listening session: twenty entries above, several of them whole albums or loop bundles.
2. **The pool is strongest for pixels and weakest for "sounds like NCS".** Chiptune under CC0 and CC BY is plentiful and made for games. For loud club-style EDM the honest candidates are TeknoAXE, Of Far Different Nature, Soft and Furious, Punch Deck and a few OGA singles. Whether any of them gives the MIKAN feeling is the thing only ears can decide. Start the session there, because if none of them lands, the answer to "beyond NCS" changes.
3. **If none lands, the next step is to pay or to ask, not to stretch a licence.** In order of effort: (a) ask the seller of a cheap pack (Tomality is the obvious one) whether a web game serving the file is fine, and keep the answer; (b) a Suno paid month, taking the downloads and a dated copy of the terms; (c) the NCS indie game enquiry, with no idea of price or wait. Stable Audio's free plan is the no-cost version of (b) if its terms read as retrieved.
4. **Do not use the "free for games but no redistribution" catalogues as plain files.** OpenTracks and Maou Damashii are tempting because they are huge and free, and OpenTracks' clause describes our set-up almost exactly. Making the audio hard to fetch (for example packing it inside another file) might answer such a clause, but that is an engineering cost taken on to satisfy a licence, and I would not start there.
5. **Skip subscriptions.** They license a finished thing, not a toy that keeps changing, and the cheap tiers leave out games.
6. **Avoid NC and SA items even though boing is non-commercial.** NC ties the music to a fact about the estate that could change. SA raises a question about the game itself that nobody has answered. There is no need for either.
7. **Record keeping is the real cost of "free".** For each file kept: the track page URL, the licence name and version as shown, the date, and the credit line, in an `ATTRIBUTION.txt` beside the files. boop already does this for its launch kit (`apps/boop/public/kits/launch/ATTRIBUTION.txt`). **[R]** Because the file can be fetched without the app, I would also put the credit in the file's own tags, so the credit travels with it. CC BY tracks then need a visible credits screen in boing. CC0 tracks need nothing, though a thank-you costs nothing.
8. **A mixed set is fine.** Nothing stops boing carrying, say, six CC0 chiptunes and four CC BY electronic tracks, one or two per theme. The credits screen lists only the CC BY ones.
