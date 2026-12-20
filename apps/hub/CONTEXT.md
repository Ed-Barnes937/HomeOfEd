# hub

The homepage at `homeofed.com` and the estate's account UI. This glossary covers
the homepage; `/account` has its own ADRs (0081, 0103).

## Language

**Home**:
One selectable layout of the homepage: Sandbox, Toy box, Console or Cards
(internal id `polish`); only Cards is built so far, the rest are planned. A
visitor picks one (picker planned) and the choice sticks on that device.
_Avoid_: Theme (that is light/dark only), skin, view.

**Shell**:
The small eager part of `/` that holds the who's-playing chip and the saved
preferences, and lazy-loads the chosen home.
_Avoid_: Layout, wrapper.

**Registry**:
The one typed list of apps (id, name, kind, href, pkg, status, blurb) that every
home reads. A registry entry with `href: null` is not yet released.
_Avoid_: App list, APPS array (in prose).

**Toy**:
The playful representation of one app inside the Sandbox or Toy box home
(planned; neither home is built yet).

**Fallback toy**:
The generic toy a home draws for an app that has no bespoke toy, so a new
registry entry works in every home with no other change.

**Preferences**:
What the shell remembers on this device in `localStorage`: the chosen home, the
set of apps switched off in the sandbox, and a last-opened stamp per app
(stamping is planned).
_Avoid_: Settings, profile (nothing here is per child).
