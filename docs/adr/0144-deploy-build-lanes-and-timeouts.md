# 0144 - Deploy: three build lanes and a 20 minute limit

- **Status:** Accepted
- **Date:** 2026-12-18
- **Related:** [ADR 0036](0036-deploy-recorded-homepage-labels.md), [ADR 0047](0047-deploy-record-lands-via-pr.md)

## Context

On 2026-12-18 a merge changed the pnpm lockfile and a shared package, so every app was affected and
`deploy.yml` ran eleven `flyctl deploy --remote-only` builds at once on Fly's one shared remote
builder, each with an uncached `pnpm install`. Installs crawled for 3 to 5 minutes, then every build
stopped producing output for 40 minutes until the run was cancelled by hand. No job had a time limit
(GitHub's default is 6 hours), and with `cancel-in-progress: false` every later deploy queues behind a
stuck run. A normal cached single-app deploy takes well under a minute of deploy step time, and ADR
0036 puts a hub remote build at about two minutes.

## Decision

- **Every job has `timeout-minutes: 20`**, the deploy jobs and `record-deploys`. An honest uncached
  build is about two minutes of build plus a few of install on a contended builder, so 20 leaves
  several times that headroom, while a hung one is cut off in tens of minutes instead of hours.
- **At most three builds at once, as three chains of jobs.** Each later job has `needs: <previous>`
  and `if: ${{ !cancelled() }}`, so it runs after a failed or unaffected predecessor and is skipped
  only when the whole run is cancelled. Each job keeps its own affected check and gates.
  - Lane 1: hub, boids, espy, karesansui, sprout
  - Lane 2: boop, fleet, boing, armoury, sprout-pipeline
  - Lane 3: silt, fridge, wotd, family
- Three, not two or four: two doubles a full-estate run's length, and the incident shows eleven is far
  too many; three keeps most of the parallelism. The number is the count of lane heads, so changing it
  means re-cutting the lanes.
- An unaffected job spends only its checkout and cached install (under a minute) before the next job
  in its lane starts. New app jobs are appended to the shortest lane.
- `record-deploys` keeps its `needs` list, so it waits on all the lane jobs it reads. Its hub redeploy
  can briefly overlap the gated sprout and family jobs, which are inert unless their go-live variables
  are set.

## Consequences

A full-estate deploy takes about five jobs in sequence rather than one, a few minutes longer, in return
for builds that finish. A job in the middle of a lane failing no longer hides the rest.

**Rejected:**
- **Concurrency groups as a semaphore.** A group holds one running and one pending job, and a newer
  pending job cancels the older pending one, so a deploy would be silently dropped.
- **A matrix with `max-parallel`.** The jobs differ (migrations via `release_command`, different
  smokes, hub and boing special, gated sprout and family jobs), and flattening them would hide that.
- **A single serial chain.** Safe but slow, and the owner asked for some parallelism.
- **Only a timeout.** It stops the hang but not the overload that causes it.
