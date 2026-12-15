# 36 - Maps that save themselves

**What to build:** A build survives closing the tab. The map format is fixed, the open map saves itself all
the time, and boing reopens on it. See the spec's "Maps and the shelf" section and
[map format and saving](19-map-format-and-saving.md).

**Blocked by:** 33 (Tray, arm and stamp)

**Status:** ready-for-agent

- [ ] A map is a format number, its mode, whether its mirror link is on, and a list of parts; a part is its id, kind, grid place, turn, size and setting, all whole numbers
- [ ] Twins are two entries each holding the other's id; a twin pointing at nothing, or two that disagree, load as plain parts with nothing moved or deleted
- [ ] A map holds no side, tuning number, theme, colour, name, seed or picture
- [ ] Maps are kept in localStorage, one entry each, plus one entry of device state (which map is open, whether a match has ever been played), behind a shelf interface with an in-memory fake for tests
- [ ] Every editor change is saved; reloading reopens the same map as it was
- [ ] Loading runs upgrade steps up to the current format number and saves back; the mechanism is tested with a made-up older format
- [ ] A map boing cannot read (damaged, or a newer format) is left in storage, kept off the shelf, keeps its slot, and never crashes the app
- [ ] A map over a part limit keeps its parts and plays; no more of that kind can be added until it is under
- [ ] An unknown setting value falls back to the part's default
- [ ] The stress map is in this format and goes through the same loading
- [ ] An ADR records maps on the device behind a shelf interface, with upgrade steps
