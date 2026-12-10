# Luxury Agent Site Playbook

The agency's step-by-step process for designing and building premium websites for luxury real estate agents and boutique brokerages (Oppenheim Group tier, California).

**Live page:** https://claude.ai/artifact/PkEUZpdWspEa7S4ak6524U (private to the owner)

## What's here

| File | What it is |
|---|---|
| `index.html` | Interactive playbook: client brief, 11 phases, checklists, and a copyable Claude Code prompt for every step. Open it in a browser. |
| `.claude/skills/luxury-agent-site/SKILL.md` | The same process as a Claude Code skill, so Claude can follow it inside a client project. |

## Using it with Claude Code

Install the skill once so it's available in every project:

```bash
mkdir -p ~/.claude/skills && cp -R .claude/skills/luxury-agent-site ~/.claude/skills/
```

Then, in a new client project, ask Claude Code: "Start a new luxury agent site using the luxury-agent-site playbook", or type `/luxury-agent-site`.

## Phases

1. Brief & fit
2. Competitor teardown
3. Art direction
4. Sitemap & content
5. Page design
6. Build the site
7. Listings & MLS data
8. Media & motion
9. Leads, CRM & AI
10. QA & launch
11. Care plan & case study

## Default stack

Figma + Figma MCP · Next.js on Vercel · Sanity · IDX API / RESO Web API · GSAP + Lenis · Mux, Cloudinary, Matterport · Follow Up Boss or HubSpot, Cal.com, Resend · Claude API · PostHog / GA4

Compliance notes in the playbook are a starting checklist, not legal advice.
