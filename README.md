<img src="assets/domus-mark.svg" width="56" alt="Domus logo">

# Domus

**The luxury agent site playbook.** An eleven-phase process for designing and building premium websites for luxury real estate agents and boutique brokerages (think Oppenheim Group, Los Angeles).

**Live:** https://angelojoy.github.io/luxury-agent-site-playbook/

## What it does

A workspace app in the style of Linear and Raycast:

- **Clients.** Each client has a brief (agent, brokerage, market, price band, MLS, CRM, domain, repo folder) and a cover photo. Every Kraftier prompt fills in from the brief.
- **Eleven phases, three panes.** Sidebar with progress rings, steps grouped by To do / In progress / Done, and a detail pane with the checklist, deliverable and Kraftier prompt.
- **Command menu.** `⌘K` jumps to any phase or step, copies any prompt, switches clients or changes theme.
- **Keyboard first.** `J` `K` steps, `[` `]` phases, `X` mark done, `C` copy prompt, `B` brief, `N` new client, `T` theme, `?` all shortcuts.
- **Private by default.** Progress is saved per client in your browser (localStorage). Nothing is sent anywhere.

## The phases

| Code | Phase |
|---|---|
| P-01 | Brief & fit |
| P-02 | Competitor teardown |
| D-03 | Art direction |
| D-04 | Sitemap & content |
| D-05 | Page design |
| B-06 | Build the site |
| B-07 | Listings & MLS data |
| B-08 | Media & motion |
| B-09 | Leads, CRM & AI |
| S-10 | QA & launch |
| S-11 | Care plan & case study |

## Use it with Claude Code

The same process ships as a Claude Code skill. Install it once:

```bash
git clone https://github.com/angelojoy/luxury-agent-site-playbook.git
cd luxury-agent-site-playbook
mkdir -p ~/.claude/skills && cp -R .claude/skills/luxury-agent-site ~/.claude/skills/
```

Then, in a client project, type `/luxury-agent-site` or say "start a new luxury agent site".

## Edit the playbook

All content lives in [`data.js`](data.js): `FIELDS` (client brief), `PHASES` (phases, steps, checks, prompts), `BENCH` and `STACK`. `{{field}}` in any string is replaced with the client's value. No build step: open `index.html` or serve the folder.

```bash
python3 -m http.server 4173
```

## Default stack

Figma + Figma MCP · Next.js on Vercel · Sanity · IDX API / RESO Web API · GSAP + Lenis · Mux, Cloudinary, Matterport · Follow Up Boss or HubSpot, Cal.com, Resend · Claude API · PostHog / GA4

Compliance notes are a starting checklist, not legal advice.

## Licence

All rights reserved. The repository is public to read, not to reuse. To use, copy or adapt any part of it, email angelojoywork@gmail.com for permission. See [LICENSE](LICENSE). Photographs are from Unsplash under the Unsplash Licence.
