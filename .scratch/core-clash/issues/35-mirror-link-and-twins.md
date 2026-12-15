# 35 - Mirror link and twins

**What to build:** A chain button on the centre line, on by default, links the two sides. While linked, a new
part gets a linked twin mirrored on the other side, and moving, turning, resizing, changing a
setting on, or binning either one changes both.

**Blocked by:** 34 (The ring, moving and undo)

**Status:** ready-for-agent

- [ ] With the link on, stamping a part places its twin, using one dot from each side's limit
- [ ] If the twin's side has none left, the stamp is refused for both
- [ ] Every ring action and a move apply to both twins; spinner direction and cannon aim mirror
- [ ] With the link off, new parts are placed alone
- [ ] Turning the link off leaves existing twins linked
- [ ] Undo treats a twinned action as one step
- [ ] The link is editor and map data; the engine knows nothing of it
- [ ] Tested as iwft
