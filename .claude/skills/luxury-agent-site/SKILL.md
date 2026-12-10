---
name: luxury-agent-site
description: Agency playbook for designing and building a premium website for a luxury real estate agent or boutique brokerage (Oppenheim Group tier, California). Use when starting a new real estate client site, or when asked "what's next" on one.
---

# Luxury agent site playbook

Follow these phases in order. Each phase produces a file in the client repo; check which already exist (`docs/`, `content/`, `sanity/schemas`, `reports/`) to find the current phase, tell the user where the project stands, and propose the next step.

Before Phase 1, make sure `docs/brief.md` exists. If not, ask for: agent or team, brokerage, core market, price band, MLS, CRM, domain.

## Phases

1. **Brief & fit** (days 1–2) → `docs/brief.md`, `docs/access.md`
   Niche, audience, goals, current site and vendor, package (Signature re-skin or Bespoke). Collect DRE licence numbers, MLS/IDX agreement, CRM access, DNS, media library. Never write credentials into the repo.
2. **Competitor teardown** (days 2–4) → `docs/research.md`, `research/screens/`, `docs/positioning.md`
   Benchmark 3 local competitors plus ogroup.com, theagencyre.com, carolwood.com. Use the built-in browser for screenshots (desktop + phone) and PageSpeed mobile. Score 1–5 on: first impression, listing page, search, neighbourhood content, lead capture, mobile. End with 5 concrete gaps to beat.
3. **Art direction** (week 1–2) → Figma "Directions" page, `src/styles/tokens.css`
   Two directions (type, palette, photo treatment, one signature motion). Client picks one. Tokens as Figma variables and CSS variables; check WCAG AA contrast.
4. **Sitemap & content** (week 2) → `docs/sitemap.md`, `sanity/schemas/*`, `content/*.md`
   Pages: Home, Properties (active/sold/off-market), Property detail, Neighbourhoods, About & Press, Sell (valuation), Journal, Contact. Schemas: property, neighbourhood, agent (with DRE #), pressItem, post, testimonial, siteSettings. Mark unverified claims `[VERIFY]`.
5. **Page design** (week 2–3) → Figma "Templates" page
   Home, Property detail, Properties + map, Neighbourhood, Sell; desktop 1440 and phone 390. Two client review rounds.
6. **Build** (week 3–5) → preview URL
   Next.js App Router + TypeScript, Tailwind on tokens, Sanity Studio at `/studio`, ISR via Sanity webhook, Vercel previews, `.env.example` only. Build templates from Figma via the Figma MCP and compare in the built-in browser at 1440 and 390.
7. **Listings & MLS data** (week 4) → `docs/listings-data.md`, `/properties`
   Hybrid: featured/off-market in Sanity; market search from IDX API or RESO Web API once the MLS licence is approved. Vercel Cron sync, cached store, luxury filters (price, neighbourhood, view, lot), map. MLS attribution + disclaimer on every IDX listing.
8. **Media & motion** (week 4–5)
   Mux films, Cloudinary/next/image AVIF, Matterport on click only. Lenis + GSAP ScrollTrigger (useGSAP with cleanup), one signature moment, `prefers-reduced-motion` respected. Targets: mobile LCP < 2.5s, CLS < 0.05.
9. **Leads, CRM & AI** (week 5)
   Showing request (with property ID), seller valuation, off-market access request, Cal.com booking; all to the CRM with source page + UTM; Resend notification; honeypot + rate limit. Claude API: "Draft story" Studio action and a concierge that answers only from our data.
10. **QA & launch** (week 6) → `docs/qa.md`
    Lighthouse mobile 90+, WCAG 2.2 AA, real devices, no `[VERIFY]` left. JSON-LD (RealEstateAgent; Residence + Offer), sitemap, robots, OG images, 301s from the old site, Search Console, DNS.
11. **Care plan & case study** (monthly) → `reports/YYYY-MM.md`
    Listing updates, one post per month, one-page report (traffic, leads by source, top listings). After 90 days, write the agency case study.

## California compliance (starting checklist, not legal advice)

- DRE licence number for each agent and the brokerage name shown on the site
- Equal Housing Opportunity statement/logo
- MLS/IDX attribution, refresh rules and data disclaimer per the client's MLS
- CCPA privacy policy, cookie notice, accessibility statement

## Rules

- Real content only; samples in Sanity must be labelled as samples.
- Never commit secrets. Never invent prices, sales figures or press; mark them `[VERIFY]`.
- Interactive version of this playbook (with copyable prompts per step): `index.html` in the playbook repo.
