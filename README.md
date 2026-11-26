# ATS Group — "Looking for an American Partner"

A single-page partner-recruitment site for **ATS Group**, a Tokyo-based
software and AI studio looking for a US-based business development partner.

Built with **Next.js 16 (App Router) + React 19 + TypeScript**.

## The pitch, in three lines
> We bring the opportunities · You bring the local connections · We share the profit
>
> Simple agreement. Full transparency.

## Features
- ⚡ App Router, server + client components, `next/font` (no layout shift)
- 🎨 **Professional dark navy + gold theme** — Inter type, thin rules, quiet
  surfaces, no illustrations (see *Theme* below)
- 🌐 **Trilingual** — English (default), 日本語 and 中文, with a header language
  switcher; choice persists across visits (localStorage). All copy lives in
  [`lib/i18n.ts`](lib/i18n.ts), FAQ in [`lib/faq.ts`](lib/faq.ts)
- 🔍 **SEO** — rich metadata, Open Graph + Twitter cards, dynamic OG image,
  JSON-LD (Organization / ProfessionalService / `seeks` Demand), `sitemap.xml`,
  `robots.txt`, web manifest
- 📱 Fully **responsive** — mobile menu, fluid type, mobile-first breakpoints
- ✉️ **Partner application form** with validation + honeypot spam protection,
  wired to **Resend**: team notification *and* applicant auto-confirmation
- 📅 Embedded **Calendly** booking widget
- ♿ Skip-link, accessible focus states, reduced-motion support, semantic markup

## Getting started
```bash
npm install
npm run dev      # http://localhost:3000
```
Production:
```bash
npm run build
npm start
```

## Theme
A restrained corporate look: deep navy, one gold accent, Inter for Latin text
(Noto Sans JP/SC for CJK), 1px rules and soft surfaces. There is no artwork;
the hero carries a "partnership model" panel that shows who brings what. The
token block at the top of [`app/globals.css`](app/globals.css) drives
everything:

| Token | Role |
|---|---|
| `--bg` `#0a1222` | deep navy page (`--bg-alt` for alternating sections) |
| `--surface` / `--surface-2` | cards and raised panels |
| `--gold` `#d6a54e` | the single accent — CTAs, kickers, key marks |
| `--blue` | secondary accent — role labels, informational notes |
| `--line` / `--line-2` | hairline borders |

Motion is deliberately quiet:
- [`components/GsapEffects.tsx`](components/GsapEffects.tsx) — a short
  fade-and-rise for every `.reveal` element as it scrolls into view.
- [`components/Hero.tsx`](components/Hero.tsx) — the intro timeline and a
  gentle parallax on the hero copy.
- [`components/How.tsx`](components/How.tsx) — the timeline rail draws with
  scroll.

All of it is gated on `prefers-reduced-motion` via `gsap.matchMedia()`.

**One pattern worth knowing:** `.gsap-animating` is added for the duration of
a tween and switches off the CSS `transform` transition underneath. Without
it the transition interpolates toward each of GSAP's per-frame writes and the
animation smears.

## Page structure
| Section | Component | Anchor |
|---|---|---|
| Hero — headline, partnership-model panel, stats | `Hero` | — |
| The offer — we bring / you bring / we share | `Deal` | `#offer` |
| Who this is for — fit **and** not-a-fit lists | `Who` | `#who` |
| How it works — 4-step timeline | `How` | `#how` |
| Terms — transparency, no upfront payment | `Terms` | `#terms` |
| About ATS Group — credibility, A·T·S | `About` | `#about` |
| Company profile — two-column table | `Company` | `#company` |
| FAQ — including the sceptical questions | `Faq` | `#faq` |
| Apply — form + Calendly | `Contact` | `#apply` |

## Email (Resend)
Configured in [`.env.local`](.env.example) (gitignored):
```
RESEND_API_KEY=...                              # your Resend key
CONTACT_TO=akiraiwata304@gmail.com              # where applications land
CONTACT_FROM=ATS Group <noreply@atsgroup.world> # verified-domain sender
```
The domain `atsgroup.world` must be verified in Resend (Domains → add the DNS
records it shows) before mail will deliver. On submit, the API
([`app/api/contact/route.ts`](app/api/contact/route.ts)):
1. emails the application to `CONTACT_TO` (applicant set as reply-to), and
2. sends the applicant a confirmation that restates, in writing, that becoming
   a partner costs them nothing.

Form field names are kept stable for the API: `companyName` carries the
applicant's **location** and `service` carries their **network type**.

## Things to edit
- **Copy / translations** — [`lib/i18n.ts`](lib/i18n.ts) (all three languages).
- **FAQ** — [`lib/faq.ts`](lib/faq.ts) (all three languages).
- **Domain, Calendly, company details** — [`lib/site.ts`](lib/site.ts).
- **Email recipients** — `.env.local`.
- **Colours** — the `:root` palette at the top of
  [`app/globals.css`](app/globals.css).

## Deliberate omissions
These were left out on purpose; re-adding them would weaken the page:
- **No revenue or earnings chart.** Projected partner income is an earnings
  claim, and an invented one reads as a red flag to the exact audience being
  recruited.
- **No specific profit-split percentage.** It is stated as negotiated and
  written down before work starts. Fill one in only once it is a real number.
- **No `JobPosting` structured data.** This is a profit-share partnership, not
  employment; marking it up as a job would misrepresent it.

## Note on this machine
Turbopack's native binary crashes here (SIGILL), so `dev`/`build` use the
**webpack** compiler (`--webpack`). On other machines you can drop that flag.

## Deploy
Optimised for **Vercel** (`npx vercel`). Add the three env vars in the Vercel
dashboard. Also runs on any Node host (`npm run build && npm start`).
