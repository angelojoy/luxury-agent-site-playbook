# Luxury Agent Site Playbook

An eleven-sheet process for designing and building premium websites for luxury real estate agents and boutique brokerages (think Oppenheim Group, Los Angeles).

**Live:** https://angelojoy.github.io/luxury-agent-site-playbook/

## What it does

- **Title block per client.** Enter the agent, brokerage, market, price band, MLS, CRM, domain and repo folder. Every Claude Code prompt in the playbook fills in with those values.
- **Eleven sheets, from first call to monthly report.** Each step has a checklist, what it delivers, the tools it uses and a copyable prompt.
- **Several clients at once.** Progress is saved per client in your browser (localStorage). Nothing is sent anywhere.
- **Approval stamps.** A sheet gets stamped when its last box is ticked.
- **Keyboard.** `J` / `K` move between sheets, `/` jumps to the title block.

## The sheets

| Code | Sheet |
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

All content lives in [`data.js`](data.js): `FIELDS` (title block), `PHASES` (sheets, steps, checks, prompts), `BENCH` and `STACK`. `{{field}}` in any string is replaced with the client's value. No build step: open `index.html` or serve the folder.

```bash
python3 -m http.server 4173
```

## Default stack

Figma + Figma MCP · Next.js on Vercel · Sanity · IDX API / RESO Web API · GSAP + Lenis · Mux, Cloudinary, Matterport · Follow Up Boss or HubSpot, Cal.com, Resend · Claude API · PostHog / GA4

Compliance notes are a starting checklist, not legal advice.
