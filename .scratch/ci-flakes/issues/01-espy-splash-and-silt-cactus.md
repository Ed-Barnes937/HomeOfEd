# 01: Harden espy's splash test and silt's cactus test

**What to fix:** PR #224 (Fleet scaffold, into `konquest-clone`) ran CI `verify` four times on one head and failed every time, only on tests it doesn't touch. It touched `packages/accounts/src/estateApps.ts`, so turbo's affected set took in every gated app.

- espy `doodle.iwft:71`: intro splash not found (3 of 4 attempts), once with doodle/profiles timeouts (espy took 6.8 min). The lead's guess: the assertion races a 1.8 s splash window.
- silt `cactus.test.ts` "climbs a tall, slow column": 30 s timeout (2 of 4). Its siblings have a 180 s timeout and it doesn't.

Both pass locally. Main's recent PR runs were green, but none ran espy and silt side by side under load.

Reproduce first, under load as close to CI as possible (e.g. run espy's iwft and silt's tests at the same time with CPU throttled or turbo concurrency 3), then fix the cause: assertions that hold however slow the runner is, not retries or longer sleeps alone. Evidence: run `47867738278` and its attempts (`gh run view 47867738278 --attempt N --log-failed`).

**Blocked by:** None

**Status:** ready-for-agent

- [ ] Each flake reproduced (or the race shown) before the fix
- [ ] espy's splash assertion can't miss the splash on a slow runner
- [ ] silt's cactus test fits its time budget like its siblings, with the reason recorded in the PR
- [ ] Both suites pass repeatedly under the load that reproduced the failure
