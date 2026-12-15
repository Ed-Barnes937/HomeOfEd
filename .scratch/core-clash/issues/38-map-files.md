# 38 - Map files

**What to build:** A map can be saved to a file and loaded back, so a shelf survives Safari clearing its
storage. An "arrow out" sits on each of the child's own maps beside its bin, and one "arrow
in" sits beside "new".

**Blocked by:** 37 (The shelf)

**Status:** ready-for-agent

- [ ] Arrow out saves one map as one file in the saved shape; starters have no arrow out
- [ ] Arrow in opens the system file picker, allows several files, and each arrives as a new own map
- [ ] A file is checked fully and never trusted: unreadable or from a newer format is refused with the shake and nothing is added
- [ ] A file over a part limit is accepted; a file over the engine's caps is refused
- [ ] With a full shelf, loading is refused like any new map; with several files, as many as fit are taken and the rest refused
- [ ] A bad file can never crash boing or change an existing map
- [ ] Tested as iwft, with the checks also tested below the UI
