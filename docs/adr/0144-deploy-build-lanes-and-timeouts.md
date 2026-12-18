# 0144 - Deploy: one affected check, three build lanes, a 20 minute limit

- **Status:** Accepted
- **Date:** 2026-12-18
- **Related:** [ADR 0036](0036-deploy-recorded-homepage-labels.md), [ADR 0047](0047-deploy-record-lands-via-pr.md)

## Context

On 2026-12-18 a merge changed the pnpm lockfile and a shared package, so every app was affected and
`deploy.yml` ran eleven `flyctl deploy --remote-only` builds at once on Fly's one shared remote
builder, each with an uncached `pnpm install`. Installs crawled for 3 to 5 minutes, then every build
stopped producing output for 40 minutes until the run was cancelled by hand. No job had a time limit
(GitHub's default is 6 hours), and with `cancel-in-progress: false` every later deploy queues behind a
stuck run. ADR 0036 estimates a hub remote build at about two minutes.

Each deploy job ran its own affected check after checkout, pnpm setup and install, so even a job for
an app the push did not touch spent about a minute before it could finish.

## Decision

- **One `changes` job runs the affected check once.** It does what every deploy job did: checkout
  with full history, install, `turbo ls --affected` with `TURBO_SCM_BASE` set to
  `github.event.before`, and an exact match on each app's package name. It exposes one `true` /
  `false` output per app. It needs no secret, so it is not gated on `FLY_API_TOKEN`; the token gate
  and the sprout and family go-live gates stay in their deploy jobs, so an app deploys exactly when it
  did before: affected and its gate open.
- **Three lanes, at most three builds at once.** Each deploy job has `needs: [changes, <previous job
  in its lane>]` (a lane head needs only `changes`) and
  `if: ${{ !cancelled() && needs.changes.outputs.<app> == 'true' }}`. An unaffected job is skipped
  in seconds and frees its lane; a failed or timed-out predecessor does not stop the lane.
  - Lane 1: hub, boids, espy, karesansui, sprout
  - Lane 2: boop, fleet, boing, armoury, sprout-pipeline
  - Lane 3: silt, fridge, wotd, family
- **Every job has `timeout-minutes: 20`.** An honest uncached build is a few minutes of install plus
  the build on a contended builder; 20 leaves several times that, and a hang is cut off in tens of
  minutes instead of hours.
- A new app gets a flag in `changes`, a job chained onto the end of the shortest lane, and its line
  in `record-deploys`.

**What a skipped job means for `record-deploys`.** An unaffected app's job now ends `skipped` with
empty outputs, where it used to end `success` with `deployed=false`. `record-deploys` records an app
only when `result == 'success' && outputs.deployed == 'true'`, so both shapes record nothing, as
before. A deployed app still ends `success` with `deployed=true` (now the gate's `ready`, since the
job only runs when affected); a failed or timed-out one ends `failure` or `cancelled` and is not
recorded. `record-deploys` keeps `if: always()`, so skipped jobs never hold it back. Nothing else
reads `needs.*`.

**If `changes` fails** (for example `turbo ls` errors), its step fails under `pipefail` before
writing any output, every deploy job's flag is empty and the job is skipped, and the run is red. No
app deploys on a guess. The old per-job check read a `turbo ls` failure as "not affected" and stayed
green.

**A timeout does not stop its lane.** Probe run
https://github.com/Ed-Barnes937/HomeOfEd/actions/runs/50338782096: job A (`timeout-minutes: 1`,
`sleep 150`) was killed with "exceeded the maximum execution time"; its result was `cancelled`, and
both B (`needs: a`, `if: !cancelled()`) and C (printing `needs.a.result`, which read `cancelled`)
ran. `cancelled()` tracks the run, not the job. The run's conclusion was `cancelled` rather than
`failure`, so a timed-out deploy shows grey, not red.

**The `deploy-timeouts` job.** Because a timed-out deploy leaves the run grey with no failed job, a
final job `needs` every deploy job and runs on `!cancelled()`. It fails with an `::error::` naming
each app whose deploy result is `cancelled`, and ignores `skipped`, `success` and `failure` (a failed
deploy already turns the run red). When a person cancels the whole run, `cancelled()` is true, the
job is skipped and reports nothing.

## Consequences

A full-estate deploy runs about five builds in sequence per lane rather than one, a few minutes
longer, in return for builds that finish. A one-app deploy waits only for `changes` and the skips
ahead of it. A job in the middle of a lane failing no longer hides the rest.

**Limits.** The three-build cap holds for the lanes only. `record-deploys` redeploys hub once the
jobs it needs finish, which can overlap the lane tails it does not wait for (sprout,
sprout-pipeline, family), so a fourth build is possible once their go-live variables are set. A
timed-out deploy reads as cancelled.

**Rejected:**
- **Concurrency groups as a semaphore.** A group holds one running and one pending job, and a newer
  pending job cancels the older pending one, so a deploy would be silently dropped.
- **A matrix with `max-parallel`.** The jobs differ (migrations via `release_command`, different
  smokes, gated sprout and family jobs), and flattening them would hide that.
- **A single serial chain.** Safe but slow, and the owner asked for some parallelism.
- **Only a timeout.** It stops the hang but not the overload that causes it.
- **Keeping the per-job affected check.** An unaffected job held its lane for 1 to 1.5 minutes, so a
  one-app deploy at a lane's end waited 4 to 6 minutes, and `record-deploys` with it.
