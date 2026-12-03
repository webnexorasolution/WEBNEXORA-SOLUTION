# WEBNEXORA SOLUTION — ANTIGRAVITY MASTER BUILD SPEC

## 0. AGENT OPERATING INSTRUCTIONS (READ FIRST)
You are a senior full-stack engineer and product designer building the official website of Webnexora Solution.

### Working rules
1. **Plan before coding.** Generate an implementation plan and task list. Do not write code until the plan is approved.
2. **Build in phases (Section 17).** Finish, run, and verify each phase before starting the next.
3. **Verify in the browser.** After each phase, run the dev server, open it in the browser agent, test at 375px, 768px, 1280px, 1536px, and record screenshots.
4. **Never fabricate.** No invented clients, testimonials, statistics, awards, founding dates, team size, prices, phone numbers, emails, social URLs, or map coordinates. Use configurable placeholders and clearly marked demo content.
5. **Never fake functionality.** The contact form must never show "success" unless the backend actually accepted the submission.
6. **No secrets in frontend code.** All keys live in server-side environment variables. Provide .env.example.
7. **Ask only when blocked.** If something is missing, use a clearly labeled placeholder in `src/config/site.ts` and list it in `TODO_BEFORE_LAUNCH.md`.
8. **Keep code maintainable:** typed, componentized, no duplicated content blocks, no dead code.

### Definition of done
The site builds with zero errors, passes lint and type checks, scores 90+ on Lighthouse (Performance, Accessibility, Best Practices, SEO) on the home page, and passes the checklist in Section 18.

---

## 1. PROJECT OVERVIEW
Build a complete, premium, responsive, production-ready website for **Webnexora Solution**, a web design, development, and website management agency based in Sasaram, Bihar, India.
The site must position Webnexora as a professional, approachable agency serving local businesses, startups, entrepreneurs, creators, educational institutions, and growing companies.

Reference for structure and flow only: [webnovaindia.com](https://webnovaindia.com/) — a clean agency site with Home, About, Services (with sub-pages), Portfolio, Pricing, Blog, Contact, a "Get a Quote" CTA, a WhatsApp-driven enquiry flow, and a trust-first tone.
*Do not copy its text, logo, images, layout, or colors. Webnexora must look and read distinctly different and noticeably more polished.*

### Lessons from the reference (avoid these)
- Social links left as YOUR-PAGE placeholders -> Hide any social icon whose URL is not configured.
- Broken footer URL (/Our%20services/...) -> Every internal link validated by an automated link check.
- Emoji/glyph icons -> Custom SVG icon set, consistent stroke weight.
- Generic stock photos for portfolio -> CSS/SVG compositions or clearly labeled demo cards.
- All enquiries routed only to WhatsApp -> Real form + backend and optional WhatsApp CTA.
- Sample visuals without clear labeling -> Demo content always carries a visible "Sample" label.

---

## 2. BRAND IDENTITY
- **Brand name:** Webnexora Solution
- **Primary tagline:** Turning Ideas Into Digital Reality.
- **Slogan:** Design. Develop. Manage. Grow.
- **Brand message:** Your Vision. Our Expertise. A Better Digital Future.
- **Category:** Web Design, Web Development, E-Commerce, Custom Web Apps, Website Maintenance
- **Location:** Aara Gumti, Gauraxni, Sasaram, Bihar, India
- **Personality:** Professional, modern, trustworthy, creative, approachable, technically capable, transparent, client-focused. Premium without feeling expensive or inaccessible to small businesses.
- **Target market:** small/local businesses, startups, shops and service providers, educational institutions, freelancers and professionals, developers/designers/creators, personal brands, growing companies, businesses needing e-commerce, and clients needing redesign or maintenance.

---

## 3. TECH STACK (VITE + REACT SPECIFICATION)
- **Framework:** React 18/19 + Vite + TypeScript (Single Page Application with fast SPA client routing & SSR/SSG/Prerender or standard static host compatibility)
- **Routing:** React Router v6/v7 with scroll restoration, query param synchronization, and 404 handling
- **Styling:** Tailwind CSS + CSS variables for design tokens
- **Animation:** Framer Motion, respecting `prefers-reduced-motion`
- **Forms:** React Hook Form + Zod (shared validation schema)
- **Content:** Typed TS data files for services, projects, process, faqs, pricing, and blog posts
- **API / Backend:** Lightweight secure backend (Express/Node or Vite API middleware) for `/api/contact` handling Resend email, Turnstile verification, rate limiting, and 503 unconfigured fallback
- **Anti-spam:** Cloudflare Turnstile + honeypot field + IP rate limiting + server validation
- **Icons:** Custom SVG icon components in `src/components/icons/`
- **Fonts:** Manrope (headings) & Inter (body)
- **Testing:** Playwright, ESLint, TypeScript strict

---

## 4. PROJECT STRUCTURE (ADAPTED FOR VITE + REACT)
```
webnexora/
├─ WEBNEXORA_SPEC.md
├─ TODO_BEFORE_LAUNCH.md
├─ README.md
├─ .env.example
├─ index.html
├─ public/
│  ├─ favicon.svg
│  ├─ og-default.png
│  └─ projects/
├─ src/
│  ├─ main.tsx
│  ├─ App.tsx
│  ├─ routes.tsx
│  ├─ pages/
│  │  ├─ HomePage.tsx
│  │  ├─ AboutPage.tsx
│  │  ├─ ServicesIndexPage.tsx
│  │  ├─ ServiceDetailPage.tsx
│  │  ├─ PortfolioIndexPage.tsx
│  │  ├─ PortfolioDetailPage.tsx
│  │  ├─ PricingPage.tsx
│  │  ├─ WebsiteMaintenancePage.tsx
│  │  ├─ BlogIndexPage.tsx
│  │  ├─ BlogDetailPage.tsx
│  │  ├─ ContactPage.tsx
│  │  ├─ PrivacyPolicyPage.tsx
│  │  ├─ TermsAndConditionsPage.tsx
│  │  └─ NotFoundPage.tsx
│  ├─ components/
│  │  ├─ layout/ (Header, Footer, MobileNav, WhatsAppButton, SkipLink, PageLayout)
│  │  ├─ sections/ (Hero, ServicesPreview, WhyUs, Process, FeaturedWork, FinalCTA)
│  │  ├─ ui/ (Button, Card, Badge, Accordion, Tabs, Input, Select, Textarea, Toast, Lightbox)
│  │  ├─ forms/ContactForm.tsx
│  │  └─ icons/ (24px, 1.5px stroke custom SVG set)
│  ├─ config/site.ts # ALL editable business info
│  ├─ content/ (services.ts, projects.ts, process.ts, faqs.ts, pricing.ts, blogPosts.ts)
│  ├─ lib/ (validation.ts, rateLimit.ts, email.ts, seo.ts, utils.ts)
│  ├─ server/ (api-server.ts or vite-plugin-api for /api/contact)
│  └─ styles/globals.css
└─ tests/ (e2e, smoke)
```

---

## 5. VISUAL DESIGN SYSTEM
### Design tokens (CSS variables)
```css
:root {
  --bg: #0b0c0f;          /* near-black */
  --bg-2: #121419;        /* charcoal */
  --bg-3: #1a1d24;        /* raised surface */
  --line: #262a33;        /* subtle borders */
  --text: #f5f4f0;        /* soft off-white */
  --muted: #9aa0ad;       /* secondary text */
  --accent: #4f6bff;      /* electric blue-violet */
  --accent-hover: #6a82ff;
  --accent-ink: #ffffff;
  --light-bg: #f6f4ef;    /* warm off-white sections */
  --light-text: #14161b;
  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 16px;
  --container: 1200px;
}
```

### Signature Details
- Subtle grid-line / blueprint background motif in hero (CSS only, low opacity).
- Numbered section markers (`01 / SERVICES`) in small mono-style labels.
- "Nexus" node motif: small connected-dots SVG used as divider/bullet referencing "nexo".
- Hairline borders that brighten to accent on hover.
- Underline-draw hover on text links.
- Strictly no excessive 3D, no generic stock photos, no fake stats, no cursor effects.

---

## 6. GLOBAL LAYOUT
- Header with responsive navigation, dropdown for 7 services, dynamic feature flags (Pricing, Blog), mobile slide-over with focus trap and body scroll lock.
- Footer with complete semantic sitemap links, real verified address only, dynamic contact/socials.
- Floating WhatsApp button with prefilled message, rendered only if `site.contact.whatsapp` is set and `features.whatsappButton` is true.

---

## 7. SECTIONS & PAGES SPECIFICATIONS
- **Home:** Hero with browser mockup composition, Services Preview (asymmetric grid), Why Choose Us (6 truthful benefit items), Process (5-step timeline), Featured Work (typed data, empty/sample badge states), Final CTA.
- **About:** Exact copy provided in spec, Mission, Vision, 5-step Approach, Who We Work With tags, Values strip.
- **Services:** Index with sticky in-page nav + 7 full detail pages (`website-design-development`, `business-corporate-websites`, `ecommerce-websites`, `portfolio-personal-websites`, `custom-web-applications`, `website-redesign-optimization`, `website-maintenance-management`), FAQ accordions, preselect link routing.
- **Portfolio:** Filterable gallery by category, detail pages, lightbox, sample concept badges, empty states.
- **Pricing:** Feature-flagged. When false: Custom Quotes explanation; when true: typed plans with disclaimers.
- **Website Maintenance:** Comprehensive service categories, Included vs Optional comparison matrix, How it works, FAQs.
- **Contact:** 2-column layout, full form with Zod validation, `/api/contact` integration, 503 NOT_CONFIGURED fallback banner, Turnstile & honeypot anti-spam.
- **Legal & Utility:** Privacy Policy, Terms & Conditions, Branded 404, Error Boundary.
- **Blog:** 3 starter practical articles, reading time, tags, table of contents.
- **SEO & Accessibility:** Meta tags, canonical links, JSON-LD schemas, skip-to-content, WCAG 2.2 AA compliant focus states.

---

## 8. BUILD PHASES
- **Phase 1 — Foundation:** Scaffold Vite + React + TS + Tailwind, tokens, site.ts, UI primitives, SVG icons, Header/Footer/MobileNav, 404/Error.
- **Phase 2 — Home Page:** Hero with CSS/SVG wireframe composition, all 6 sections, responsive testing at 375/768/1280/1536px.
- **Phase 3 — Services:** Index page, 7 detail pages, FAQ accordions, preselect link routing.
- **Phase 4 — About, Maintenance, Pricing:** Content implementation, comparison table, pricing feature flag toggle testing.
- **Phase 5 — Portfolio:** Projects data model, category filter tabs, detail pages, lightbox, sample concept badge, empty state.
- **Phase 6 — Contact + API:** Form validation, honeypot, Turnstile, backend API endpoint, 503 not-configured state, rate limiting.
- **Phase 7 — Blog, Legal, SEO & Schemas:** 3 starter articles, privacy/terms, JSON-LD schemas, sitemap, robots.
- **Phase 8 — QA & Polish:** Testing, Lighthouse check, accessibility audit, link check, README.md, TODO_BEFORE_LAUNCH.md.
