# 17: Go-live

**What to build:** Ed takes Fleet live at `fleet.homeofed.com` from the go-live runbook: create the Fly app, the proxied Cloudflare CNAME with Full (strict) TLS, the Fly cert, and the first deploy. Agents prepare the runbook steps and stop; they run no infra command.

**Blocked by:** 02 to 16 (the epic merged to main)

**Status:** ready-for-human

- [ ] Fly app created and first deploy green
- [ ] `fleet.homeofed.com` serves Fleet behind the estate gate
- [ ] CI's deploy job deploys Fleet on its next change
- [ ] Ed's real-device check: taps on a tablet (eighths on small planets) and a phone (count-up picking)
