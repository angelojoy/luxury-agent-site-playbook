const FIELDS = [
  { id: "agent", label: "Agent or team", ph: "e.g. Avery Lane Group" },
  { id: "brokerage", label: "Brokerage", ph: "e.g. Compass" },
  { id: "market", label: "Core market", ph: "e.g. Hollywood Hills & Sunset Strip" },
  { id: "price", label: "Typical price band", ph: "e.g. $5M–$40M" },
  { id: "mls", label: "MLS", ph: "e.g. The MLS (CLAW) / CRMLS" },
  { id: "crm", label: "CRM", ph: "e.g. Follow Up Boss" },
  { id: "domain", label: "Domain", ph: "e.g. averylane.com" },
  { id: "repo", label: "Project repo folder", ph: "e.g. ~/Documents/clients/avery-lane" }
];

/* Each phase: steps with checks, deliverable, tools, and a Claude Code prompt. {{field}} = brief value. */
const PHASES = [
 { id: "brief", group: "Plan", title: "Brief & fit", when: "Days 1–2",
   why: "Decide whether this is a template re-skin or a bespoke build, and collect every login and asset before design starts. Missing MLS approval is the most common thing that stalls a launch.",
   steps: [
    { t: "Discovery call", checks: [
      "Niche and neighbourhoods they actually win in, with their last 12 months of closed deals",
      "Who the site is for: buyers, sellers, developers, press, or recruiting agents",
      "Current site and vendor (Agent Image, Luxury Presence, kvCore, custom) and what they dislike about it",
      "Package: Signature (starter re-skin) or Bespoke (custom design and motion)"],
      out: "docs/brief.md", tools: "Call notes, Claude Code",
      prompt: `Create docs/brief.md for a luxury real estate website for {{agent}} ({{brokerage}}), selling {{price}} homes in {{market}}.
Use my call notes pasted below. Sections: Who they are, Audience (ranked), Goals for the site (measurable), What they dislike about their current site, Must-have features, Assets we have, Assets we need, Open questions.
Keep it to one page. Flag anything I didn't cover as an open question.

NOTES:
<paste notes>` },
    { t: "Collect access and assets", checks: [
      "California DRE licence number for every agent shown on the site",
      "MLS membership and IDX/RESO data agreement started with {{mls}}",
      "{{crm}} admin access or API key, domain registrar and DNS access for {{domain}}",
      "Photo, video and drone library, logos, press clippings, testimonials, socials"],
      out: "docs/access.md (no secrets in the repo)", tools: "1Password / shared vault",
      prompt: `Create docs/access.md for the {{agent}} project: a checklist table of every account and asset we need (MLS {{mls}}, IDX vendor, {{crm}}, domain {{domain}}, Vercel, Sanity, Mux, Cloudinary, Google Search Console, GA4/PostHog, Matterport). Columns: item, owner, status, where it's stored. Never write real credentials into the file; point to the vault instead.` }
 ]},
 { id: "research", group: "Plan", title: "Competitor teardown", when: "Days 2–4",
   why: "Score the sites this client competes with, then write down exactly where we will beat them. The benchmark cards at the end of this page are the starting set.",
   steps: [
    { t: "Benchmark the competition", checks: [
      "Pick 6–8 sites: 3 direct local competitors of {{agent}}, plus ogroup.com, theagencyre.com, carolwood.com",
      "Screenshot home, listing detail, search and a neighbourhood page, desktop and phone",
      "Run PageSpeed Insights (mobile) on each and record LCP and the performance score",
      "Score each 1–5: first impression, listing page, search, neighbourhood content, lead capture, speed"],
      out: "docs/research.md + /research/screens", tools: "Claude built-in browser, PageSpeed Insights, Apify",
      prompt: `Research the luxury real estate sites competing with {{agent}} in {{market}}.
Benchmark set: ogroup.com, theagencyre.com, carolwood.com, plus 3 local competitors I'll list here: <names>.
For each site, using the built-in browser: open home, one listing detail page, search, and one neighbourhood page; save screenshots to research/screens/<site>/. Score each 1–5 on first impression, listing page, search, neighbourhood content, lead capture and mobile. Record the PageSpeed mobile score and LCP.
Write docs/research.md with the score table, 3 things worth borrowing from each site, and a "Where we win" list of 5 concrete gaps.` },
    { t: "Write the positioning", checks: [
      "One sentence: what {{agent}} is known for and for whom",
      "3 proof points (sales record, press, specialism)",
      "Tone of voice: 3 words it is and 3 words it is not"],
      out: "docs/positioning.md", tools: "Claude Code",
      prompt: `Using docs/brief.md and docs/research.md, write docs/positioning.md for {{agent}}: a one-line positioning statement, 3 proof points, a tone-of-voice table (is / is not), and 5 homepage headline options in that voice. No clichés like "luxury lifestyle" or "dream home".` }
 ]},
 { id: "brand", group: "Design", title: "Art direction", when: "Week 1–2",
   why: "Luxury reads through restraint: type, space, photography and pace. Show the client two clear directions and pick one before any page is designed.",
   steps: [
    { t: "Two directions", checks: [
      "Direction A and B, each with type pairing, palette, photo treatment and one motion idea",
      "Build each as a single hero mock with the client's real photography",
      "Client picks one direction, and you record the feedback"],
      out: "Figma: Directions page", tools: "Figma + Figma MCP, Claude Code",
      prompt: `Read docs/positioning.md. Propose two art directions for {{agent}}'s site, for {{price}} buyers in {{market}}. For each: name, mood in 2 lines, display + body typeface (Google Fonts or licensable), 5-colour palette with hex values, photo treatment, one signature motion moment.
Then create both as hero mockups in Figma using the Figma MCP on a page called "Directions", using placeholder frames for photos I'll drop in.` },
    { t: "Design tokens", checks: [
      "Colour, type scale, spacing and radius as Figma variables",
      "Same tokens exported to the starter's tokens file",
      "Contrast check: body text passes WCAG AA on every background"],
      out: "src/styles/tokens.css + Figma variables", tools: "Figma variables, Claude Code",
      prompt: `From the chosen direction in Figma, create design tokens for the {{agent}} site: colours (light + dark if used), type scale (display, h1–h4, body, caption), spacing scale and radii. Write them to src/styles/tokens.css as CSS custom properties and wire them into tailwind.config. Check every text/background pair for WCAG AA contrast and list any that fail.` }
 ]},
 { id: "content", group: "Design", title: "Sitemap & content", when: "Week 2",
   why: "Model the content so the agent can add a listing or a journal post in Sanity without touching design. The compliance blocks go in now, not at launch.",
   steps: [
    { t: "Sitemap and content model", checks: [
      "Pages: Home, Properties (active, sold, off-market), Property detail, Neighbourhoods, About & Press, Sell (valuation), Journal, Contact",
      "Sanity schemas: property, neighbourhood, agent, pressItem, post, testimonial, siteSettings",
      "Off-market listings gated behind a 'request access' form"],
      out: "docs/sitemap.md + sanity/schemas", tools: "Sanity, Claude Code",
      prompt: `Write docs/sitemap.md for {{agent}}'s site (Home, Properties with active/sold/off-market, Property detail, Neighbourhoods, About & Press, Sell with a valuation form, Journal, Contact).
Then create Sanity v3 schemas in sanity/schemas for: property (address, price, status, beds, baths, sqft, lot, gallery, video, matterport URL, floor plans, story, neighbourhood ref, MLS number, listing agent), neighbourhood, agent (incl. DRE licence number), pressItem, post, testimonial, siteSettings. Add validation and preview config.` },
    { t: "Copy and compliance", checks: [
      "Claude drafts all page copy in the agreed voice; the agent edits and approves it",
      "California DRE licence numbers and brokerage name displayed on the site (footer + agent pages)",
      "Equal Housing Opportunity logo, MLS/IDX attribution and data disclaimer",
      "CCPA privacy policy, cookie notice and accessibility statement"],
      out: "content/*.md, approved", tools: "Claude Code, client review",
      prompt: `Draft all page copy for {{agent}} from docs/positioning.md into content/<page>.md. Include a footer compliance block: brokerage ({{brokerage}}), each agent's California DRE licence number (placeholders), Equal Housing Opportunity statement, and an MLS data disclaimer placeholder for {{mls}}. Mark every claim that needs a source (sales figures, rankings, press) with [VERIFY].` }
 ]},
 { id: "design", group: "Design", title: "Page design", when: "Week 2–3",
   why: "Design the five templates that carry the site. Everything else is built from those parts.",
   steps: [
    { t: "Key templates in Figma", checks: [
      "Home, Property detail, Properties index with map, Neighbourhood, Sell/valuation",
      "Phone layouts for each, designed rather than squeezed",
      "Built from the shared component library (nav, hero, gallery, stat row, CTA, footer)",
      "Two client review rounds, with feedback in Figma comments"],
      out: "Figma: approved templates", tools: "Figma + Figma MCP",
      prompt: `Using the approved tokens and the Figma MCP, design these templates for {{agent}} on a page called "Templates": Home, Property detail, Properties index with map, Neighbourhood, Sell. Desktop 1440 and phone 390 for each. Use real copy from content/ and image placeholders sized to the real aspect ratios. Property detail must have: full-bleed gallery, key facts row, story, floor plans, 3D tour, location, and a private showing request.` }
 ]},
 { id: "build", group: "Build", title: "Build the site", when: "Week 3–5",
   why: "Start from the agency starter so the work goes into this client's design rather than plumbing.",
   steps: [
    { t: "Project setup", checks: [
      "New repo from the starter: Next.js (App Router, TypeScript), Tailwind, Sanity Studio at /studio",
      "Vercel project with preview deploys on every branch",
      "Environment variables set in Vercel, never committed",
      "Sanity dataset seeded with 3 real properties and 2 neighbourhoods"],
      out: "Live preview URL", tools: "Next.js, Sanity, Vercel, GitHub",
      prompt: `In {{repo}}, set up the {{agent}} site: Next.js (App Router, TypeScript), Tailwind wired to src/styles/tokens.css, Sanity Studio embedded at /studio using the schemas in sanity/schemas, and ISR revalidation via a Sanity webhook. Add .env.example with every variable name and no values. Seed Sanity with 3 sample properties and 2 neighbourhoods clearly marked as samples.` },
    { t: "Pages from Figma", checks: [
      "Each template built from the Figma frames, component by component",
      "next/image with AVIF/WebP and correct sizes on every image",
      "Pixel check against Figma at 1440 and 390"],
      out: "All templates on preview", tools: "Figma MCP, Claude Code, built-in browser",
      prompt: `Build the Property detail template from Figma (I'll paste the frame link) using the Figma MCP. Reuse components in src/components; create new ones only where the design needs them. Data comes from the Sanity property schema. Then open the preview in the built-in browser at 1440 and 390 wide, compare with the Figma frame, and fix differences.` }
 ]},
 { id: "listings", group: "Build", title: "Listings & MLS data", when: "Week 4",
   why: "Most luxury agents need their own listings to look extraordinary, plus search across the market. Split the two: exclusive and featured listings live in Sanity, market search comes from the IDX feed.",
   steps: [
    { t: "Choose the data route", checks: [
      "Featured and off-market: entered in Sanity, full creative control",
      "Market search: IDX vendor API or RESO Web API through {{mls}}, once the licence is approved",
      "Confirm display rules: attribution, refresh frequency, which fields may be shown, and sold-data limits"],
      out: "docs/listings-data.md", tools: "IDX vendor docs, MLS rules",
      prompt: `Write docs/listings-data.md for {{agent}}: compare (1) Sanity-only featured listings, (2) an IDX vendor API, (3) a direct RESO Web API feed from {{mls}}. For each: cost, setup time, design control, SEO (are listing pages indexable on our domain?), compliance burden. Recommend a hybrid and list the display rules I must confirm with the MLS.` },
    { t: "Search and sync", checks: [
      "Scheduled sync job, with listings cached in our own store for speed",
      "Search filters luxury buyers use: price, neighbourhood, view, lot size, architecture",
      "Map view with active and recently sold listings",
      "Attribution and disclaimer rendered on every IDX listing"],
      out: "Working /properties search", tools: "Next.js route handlers, Vercel Cron",
      prompt: `Implement IDX listing sync for {{agent}}: a Vercel Cron route that pulls active listings for {{market}} above the low end of {{price}} from the IDX API (client in src/lib/idx.ts, keys from env), normalises them to our Property type, and caches them. Build /properties with filters (price, neighbourhood, beds, view, lot size) and a map view. Render the MLS attribution and disclaimer on every IDX-sourced listing.` }
 ]},
 { id: "motion", group: "Build", title: "Media & motion", when: "Week 4–5",
   why: "This is where the site has to look better than template vendors' sites, and still load fast. Every effect has to earn its place.",
   steps: [
    { t: "Media pipeline", checks: [
      "Hero and property films through Mux, with a poster frame and adaptive streaming",
      "Images through Cloudinary or next/image: AVIF, responsive sizes, blur placeholders",
      "Matterport tours lazy-loaded behind a click, never on page load"],
      out: "Media components", tools: "Mux, Cloudinary, Matterport",
      prompt: `Add a media layer to the {{agent}} site: a <Film> component using Mux (poster, muted autoplay only on desktop hero, controls elsewhere), a <Gallery> with full-screen lightbox and keyboard navigation, and a <Tour> that shows a poster and loads the Matterport iframe only on click. Keep the home page under a 2.5s LCP on mobile.` },
    { t: "Motion system", checks: [
      "Lenis smooth scroll + GSAP ScrollTrigger for reveals and one signature moment",
      "Page transitions between listings",
      "prefers-reduced-motion respected everywhere",
      "No layout shift from animation (CLS under 0.05)"],
      out: "src/motion/*", tools: "GSAP, Lenis",
      prompt: `Add the motion system for {{agent}}: Lenis smooth scrolling, GSAP ScrollTrigger reveals for section headings and image masks, and the one signature moment from the art direction. Use useGSAP with proper cleanup. Every animation must be disabled or reduced under prefers-reduced-motion. Then check CLS in the built-in browser and fix any shift.` }
 ]},
 { id: "leads", group: "Build", title: "Leads, CRM & AI", when: "Week 5",
   why: "A luxury site earns its fee through enquiries. Every form lands in {{crm}} with the property and source attached, and nothing feels like a pop-up.",
   steps: [
    { t: "Lead capture", checks: [
      "Private showing request on every property, with the property ID passed to the CRM",
      "Seller valuation form on the Sell page",
      "Off-market access request, approved by the agent",
      "Booking through Cal.com for consultations",
      "Each lead tagged with source page and UTM parameters"],
      out: "Leads arriving in {{crm}}", tools: "{{crm}} API, Cal.com, Resend",
      prompt: `Wire lead capture for {{agent}} into {{crm}}: server actions for showing requests (include property ID, address, price), seller valuations, and off-market access requests. Attach the source page and UTM parameters. Send the agent an email notification via Resend. Add spam protection (honeypot + rate limit). Test each form end to end against a {{crm}} sandbox or test account.` },
    { t: "AI extras", checks: [
      "Claude-written property story drafts inside Sanity Studio, always edited by the agent",
      "Concierge chat answering from our own listing and neighbourhood data, handing off to the agent",
      "AI virtual staging only on clearly labelled images"],
      out: "Studio action + /api/concierge", tools: "Claude API, Sanity",
      prompt: `Add two AI features to the {{agent}} site using the Claude API: (1) a Sanity Studio document action "Draft story" that writes a 150-word property story from the listing fields in the agreed tone of voice; (2) a concierge chat that answers only from our Sanity properties and neighbourhoods, never invents prices or facts, and offers to book a showing via the lead form when asked about viewing. Keys from env.` }
 ]},
 { id: "launch", group: "Ship", title: "QA & launch", when: "Week 6",
   why: "Launch when the site is fast, findable, accessible and compliant, and the old site's URLs redirect.",
   steps: [
    { t: "Quality pass", checks: [
      "Lighthouse mobile 90+ on Home, Property detail, Properties",
      "WCAG 2.2 AA: keyboard, focus, alt text, contrast, captions on films",
      "Tested on iPhone Safari, Android Chrome, desktop Safari/Chrome",
      "All [VERIFY] claims checked and approved by the agent"],
      out: "docs/qa.md", tools: "Built-in browser, Lighthouse",
      prompt: `Run a launch QA pass on the {{agent}} preview: Lighthouse (mobile) on Home, /properties and one property page; keyboard-only navigation through the showing form; alt text and contrast audit; check the film captions; search the repo for [VERIFY]. Write docs/qa.md with pass/fail per item and fix everything you can.` },
    { t: "SEO and go-live", checks: [
      "Schema.org: RealEstateAgent, and Residence + Offer on each property page",
      "Sitemap, robots, Open Graph images per listing",
      "301 redirects from every old URL on the previous site",
      "Search Console, analytics and the CRM checked live; DNS for {{domain}} moved"],
      out: "Live on {{domain}}", tools: "Vercel, Search Console",
      prompt: `Prepare {{agent}}'s site for launch on {{domain}}: add JSON-LD (RealEstateAgent sitewide; Residence + Offer on property pages), sitemap.xml including properties and neighbourhoods, robots.txt, and dynamic OG images per property. Crawl the old site's URLs (I'll paste the list or sitemap) and write 301 redirects in next.config. List the DNS records to change.` }
 ]},
 { id: "care", group: "Ship", title: "Care plan & case study", when: "Monthly",
   why: "The retainer is where the agency's steady revenue comes from, and every launch becomes a case study for your own site.",
   steps: [
    { t: "Monthly care", checks: [
      "New listings styled and published, sold listings moved to the archive",
      "One journal or neighbourhood post per month",
      "Monthly report: traffic, leads by source, top listings",
      "Dependency updates and an uptime check"],
      out: "reports/YYYY-MM.md", tools: "PostHog / GA4, {{crm}}",
      prompt: `Write this month's report for {{agent}} in reports/<YYYY-MM>.md: visits, top pages, top properties, leads by form and source from {{crm}}, and 3 recommendations. Keep it to one page a busy agent will actually read.` },
    { t: "Case study", checks: [
      "Before/after screenshots and speed scores",
      "Results after 90 days: leads, time on property pages, listing enquiries",
      "Client quote, approved for use"],
      out: "Case study for the agency site", tools: "Claude Code",
      prompt: `Write a case study for the {{agent}} project for our agency site: the problem, what we built (design, listings, motion, leads), before/after speed scores from docs/research.md and docs/qa.md, and results after 90 days. 400 words, plain and specific. Mark any figure I haven't confirmed with [VERIFY].` }
 ]}
];

const BENCH = [
 { name: "The Oppenheim Group", url: "ogroup.com",
   good: "Strong brand presence, interactive neighbourhood guides, a live map of active and pending listings, and listing pages that show views and saves.",
   gap: "Built on Agent Image's platform. Motion and page structure follow a vendor template, and the listing experience is closer to a portal than a story." },
 { name: "The Agency", url: "theagencyre.com",
   good: "Editorial photography, confident type, and a brand that works across many offices and agents.",
   gap: "A big network site. Individual agents get profile pages, not a site of their own. That's the opening for a boutique build." },
 { name: "Carolwood Estates", url: "carolwood.com",
   good: "Restraint: lots of space, large imagery, very little copy. Feels like a gallery.",
   gap: "Little neighbourhood depth or tooling for sellers; lead capture is minimal." },
 { name: "Development sites (Awwwards)", url: "awwwards.com/websites/real-estate",
   good: "Single-property and residence sites set the bar for motion, film and storytelling.",
   gap: "Usually one-off marketing sites with no live listings, CRM or SEO. We combine their craft with a working lead system." }
];

const STACK = [
 ["Design", "Figma + Figma MCP", "Shared component library; each client is a re-skin, not a rebuild"],
 ["Frontend", "Next.js on Vercel", "Fast, indexable listing pages, preview deploys"],
 ["CMS", "Sanity", "Agent edits listings and posts without touching design"],
 ["Listings", "Sanity (featured) + IDX API / RESO Web API", "Full creative control on exclusives, market search from the MLS"],
 ["Motion", "GSAP + Lenis", "Scroll-driven, interruptible, reduced-motion aware"],
 ["Media", "Mux, Cloudinary, Matterport", "Film and photography without slow pages"],
 ["Leads", "Follow Up Boss or HubSpot, Cal.com, Resend", "Every enquiry lands in the CRM with context"],
 ["AI", "Claude API", "Story drafts in Studio, a concierge grounded in our own data"],
 ["Analytics", "PostHog or GA4, Search Console", "Monthly report and proof for case studies"]
];

