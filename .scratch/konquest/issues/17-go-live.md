# 17: Go-live

**What to build:** Ed takes Fleet live at `fleet.homeofed.com` from the go-live runbook: create the Fly app, the proxied Cloudflare CNAME with Full (strict) TLS, the Fly cert, and the first deploy. Agents prepare the runbook steps and stop; they run no infra command.

**Blocked by:** 02 to 16 (the epic merged to main)

**Status:** ready-for-human

- [x] Fly app created and first deploy green (Ed's go-live, hoe-fleet v2, 2026-12-08)
- [x] `fleet.homeofed.com` serves Fleet behind the estate gate (/health ok, / 302 to the account gate, 2026-12-09)
- [x] CI's deploy job deploys Fleet on its next change (run 48361037878, PR #249 merge b1c5e01e, 2026-12-09)
- [ ] Ed's real-device check: taps on a tablet (eighths on small planets) and a phone (count-up picking)
