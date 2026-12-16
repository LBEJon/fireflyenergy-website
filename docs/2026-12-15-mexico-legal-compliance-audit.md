# fireflyenergy.mx: Mexico legal-compliance audit and gap list

**Borrador: pendiente de revisión por abogado / Draft for review by a Mexican lawyer.** This is an engineering audit, not legal advice.

- Date: 2026-12-15. Branch `feat/mx-legal-compliance-preview` (draft PR, not merged, not deployed).
- Business details used: Nordic Elevators, S.A.S. de C.V. · trade name Firefly Energy · RFC NEL2407033Y5 · Carretera a La Cieneguita Km 3, La Cieneguita, C.P. 37896, San Miguel de Allende, Guanajuato · +52 415 180 5030 · sma@fireflyenergy.mx (source: CRM `src/server/services/commit/installer.ts`).
- Policy terms read from the CRM agreement (`src/server/services/commit/contract-terms.ts`, `contract-facts.ts`, `schedule.ts`, `warranty-policy.ts` on origin/main, read only) and the live CRM product table (read-only SELECT).

## 1. Inventory

### Pages (built from `site/`)

| Page | ES | EN | Personal data collected |
|---|---|---|---|
| Home | `/es/` | `/` | None directly; WhatsApp, phone and email links |
| Calculator (assessment) | `/es/calculator/` | `/calculator/` | CFE bill upload, proposal form, site-visit form |
| Business | `/es/industrial/` | `/industrial/` | Business assessment form |
| FAQ | `/es/faq/` | `/faq/` | None |
| **New:** legal pages | `/es/legal/privacy/`, `/terms/`, `/warranty/`, `/deposits/` | same under `/legal/` | None |

The repo root also holds legacy static pages (`index.html`, `faq.html`, `es/`, `compare/`, `survey/`, `redesign/`, `mockups/`). Production (Cloudflare Workers) serves only `site/dist`, so they are not live there. **The Netlify site `fireflysma` serves the repo root** (confirmed: its deploy preview 404s on the new `/es/legal/` pages), so those old pages, including the survey forms, are public on netlify.app without any notice. Retire that site or point it at `site/dist`.

### Forms and contact paths

| Path | Fields | Needed? | Where it goes |
|---|---|---|---|
| CFE bill upload (calculator step 1, optional) | Bill image/PDF: holder name, address, service no., meter no., tariff, usage history, amounts | Yes for sizing; optional (manual kWh entry exists) | `site-cfe-parse` → CRM storage → Anthropic API reads it |
| Proposal form (calculator step 5) | Name (req.), phone + country code and/or email (one req.), "this number has WhatsApp" flag, plus the assessment answers | Yes, all | `site-lead` → Supabase `site_lead` (+ IP for rate limit) → n8n ping and Fable CRM intake |
| Site-visit form (calculator door B) | Same as above + area/neighborhood (optional) + free-text note (optional) | Yes; both extras optional and needed for a visit | same |
| Business form (`/industrial`) | Company, name, facility type, monthly CFE spend range, tariff (optional), one contact field | Yes; spend range is company data, could be made optional | same |
| WhatsApp links (nav bubble, mobile bar, footer, success screens, dealers) | Opens wa.me; some prefill a message with the visitor's name (after they submitted) | n/a | Meta / WhatsApp |
| Dealer inquiry | **There is no dealer form**: WhatsApp link with a prefilled message and a `mailto:` link | n/a | WhatsApp / email |

No field was dropped: every field is either required to answer the request or already optional. The one candidate is the business form's *monthly spend* (required today); it is company data, not personal data. Jon can make it optional.

### Analytics, pixels, embeds and cookies

| Item | Before | In this preview |
|---|---|---|
| Google Analytics 4 (`G-9J8DG3FW7Y`, set in `wrangler.toml`) | Loaded on every production page view **before any consent**; sets `_ga`, `_ga_*` (2 years) | Loads only after "Accept"; verified on a simulated `fireflyenergy.mx` host: 0 tracking requests before a choice and after Reject, `gtag/js` only after Accept |
| Google Ads, Meta Pixel | Code present, no IDs configured, so not loaded | Same, and now consent-gated too |
| Google Fonts | Loaded from Google on every page (IP address goes to Google; no cookies) | Unchanged; disclosed in the notice. Optional fix: self-host |
| Video / embeds | Hero film self-hosted; no YouTube/Maps/iframes | n/a |
| Local storage | none | `ff-consent` (essential, records the cookie choice) |

## 2. Gap list

### Fixed in the preview

1. **No privacy notice.** Added the full *Aviso de privacidad integral* (ES binding + EN), drafted under the LFPDPPP published 20 March 2025: identity and domicile, data per form, express consent for financial/property data (CFE amounts, payments), primary and secondary purposes, refusal mechanism, transfers (CFE, installers/dealers, manufacturers, authorities), processors (Cloudflare, Supabase, Anthropic, n8n, WhatsApp, email, Google), ARCO + revocation + limitation, opt-out list and REPEP, retention, security, cookies and how to disable them, changes.
2. **No short notice beside forms.** Added a short notice with a link to the full notice above the submit button of all three forms, and a separate notice under the CFE-bill upload.
3. **No privacy acknowledgment.** A required "I have read and accept the Privacy notice" checkbox on all three forms; submit stays disabled (residential) or fails native validation (business) until it is ticked. The "message us on WhatsApp" link used to silently save a half-filled form; it now saves nothing without the acknowledgment.
4. **No separate marketing consent.** A separate, unticked opt-in for WhatsApp/email marketing. Both choices travel with the lead as `config.consent` (`privacy_notice_ack`, `marketing_opt_in`, `notice_version`, `at`), so no edge-function change or deploy is needed.
5. **Tracking before consent.** Cookie banner with Reject and Accept as equal buttons; nothing loads before a choice; "Cookie preferences" in every footer reopens it; withdrawing consent deletes the `_ga` cookies and reloads.
6. **Footer missing legal identity.** Every page's footer now shows trade name, legal name, RFC, address, phone, email, the four legal links and cookie preferences. The copyright names the legal entity. The structured data (schema.org) said `legalName: "Nordic Electric"`; it now says Nordic Elevators, S.A.S. de C.V. with the RFC.
7. **No terms, warranty or deposit policy.** Drafted Terms of service, Warranty (8-year), and Deposits/cancellations/refunds, ES + EN, each marked as a draft for a lawyer.
8. **Warranty over-claim.** The site said "8-year warranty *including installation*". The agreement gives an 8-year **Firefly** warranty on inverter and battery (confirmed: every active inverter and battery in the CRM has `firefly_warranty_years = 8`) and **2 years** on installation parts and workmanship from commissioning (`INSTALL_WARRANTY_YEARS = 2`). All copy and the FAQ table now say that.
9. **Unbacked claims softened** (full list in section 3).
10. **Amounts and IVA.** The only amounts on the site are the business form's monthly-spend ranges; the label now says they include IVA, as on the CFE bill. No prices appear anywhere.
12. **Server-side consent record (bot:Reviewer).** The acknowledgment was only enforced in the browser. `site-lead` (`supabase/functions/site-lead/lead.mjs`) now sets `config.privacy_ack_missing` on any lead that arrives without `config.consent.privacy_notice_ack === true`, and keeps the consent block (with `notice_version`). It flags rather than rejects, so a page cached from before the rollout can't lose a real lead. **This needs a separate Supabase function deploy**: merging the site doesn't ship it. Switch to rejecting once every live page sends consent.
13. **Review follow-ups:** Google Fonts is now named in the privacy notice's providers list. The deposit page now says "unless your agreement sets a different schedule" (the CRM bills add-ons under US$500 at 100% on signing). Withdrawing consent also clears `_gcl_*` and `_fbp` cookies, in case Ads or the Pixel are ever turned on.
11. **Accessibility.** Form-field borders were 1.2:1 against the page (WCAG 1.4.11 needs 3:1); now 3.6:1 via a new `--ff-field-line` token. The business form's focus ring was lime on white (1.7:1); now ink. Business-form inputs overflowed their grid cell at desktop width (missing `box-sizing`); fixed. New controls have visible labels, real checkboxes, keyboard focus styles, 44px buttons, and links that open a new tab say so to screen readers. The mobile action bar no longer covers the footer's legal line.

### Needs Jon or a lawyer

**First:** deploy the `site-lead` change (the server-side consent item above) to Supabase when the site goes live, and have the CRM intake read `config.privacy_ack_missing`.

1. **Lawyer review of every draft**, in particular: article references and the name of the data-protection authority under the 2025 law; the ARCO deadlines used (20 business days to answer, 15 to carry out); and whether CFE consumption and billed amounts count as financial/property data that needs **express consent before the upload** (today the bill is uploaded at step 1 and read by the CRM/Anthropic, while the checkbox comes at step 5). If yes, add a consent checkbox at the upload.
2. **Cancellation is not in the agreement.** The CRM contract has no cancellation or refund clause. The draft policy proposes: free cancellation within 5 business days of signing (LFPC art. 56 for off-premises sales likely applies to agreements signed at the customer's home or online), deposit refund less documented costs before delivery, no unilateral cancellation after delivery, and full refund when Firefly can't perform. Jon must decide those rules and the CRM contract needs a matching clause.
3. **Blanks to fill:** warranty response time **[2 business days]**, refund time **[15 business days]**, lead retention **[24 months]**.
4. **Warranty exclusion vs. marketing.** The agreement excludes "electrical surge" damage while the site sells protection from voltage spikes. The draft narrows it to "surges outside the equipment's specifications"; the agreement should match.
5. **IVA in the agreement (tax risk).** USD agreements say "This transaction is not subject to IVA and no tax invoice (CFDI) will be issued." Have the accountant confirm; the site now only promises that each proposal states whether IVA is included.
6. **Marketing opt-in reaches the CRM only as data.** `config.consent.marketing_opt_in` is stored with each lead, but the Fable CRM intake doesn't map it yet; until it does, staff must not send marketing to leads without that flag.
7. **Installers/dealers.** If the teams who install are independent companies, the notice's transfer table is right and each needs a data-processing or confidentiality agreement; if they are Firefly staff, delete that row.
8. **Processor agreements and international transfers** (Supabase, Anthropic, Cloudflare, Meta, Google, the email provider): confirm each has terms covering Mexican personal data.
9. **"20 years serving Mexico"** is confirmed in PRODUCT.md, but the legal entity's RFC shows it was incorporated in July 2024. Make sure the claim is framed as the team's experience or can be documented (PROFECO misleading-advertising risk).
10. **Spec sources.** Restore an exact switchover figure (for example "≤ 10 ms in UPS mode") only with the inverter datasheet transfer time; "6,000+ cycles" needs the battery datasheet (now worded "manufacturer-rated").
11. **Public name.** The old footer said "Firefly Energy by Nordic Electric"; the razón social is Nordic **Elevators**. Pick the public wording.
12. **Image rights** (section 4).
13. **Default language.** The site's default (root) is English, with Spanish under `/es/`. The legal texts say Spanish is binding. Making Spanish the root is a routing/SEO change for Jon to decide.
14. **Preview safety.** `site-lead` CORS allows `*.workers.dev` preview origins, so forms on the Workers branch preview (the link to review this PR) create real CRM leads: look, don't submit. The Netlify deploy preview (`fireflysma`) builds the legacy repo-root site, not `site/`, so it shows none of the Astro site; retire it or point it at `site/dist`.
15. Optional: self-host Google Fonts so no IP address goes to Google before consent.
16. Optional a11y: the disabled residential submit button doesn't say why it's disabled; consider an inline hint.

## 3. Claims changed

| Where | Before | After |
|---|---|---|
| Meta description (ES/EN) | "Under 20 ms switchover, 8-year warranty." | "Automatic switchover in milliseconds, 8-year warranty on inverter and battery." |
| Hero subhead | "…carry on in under 20 milliseconds." | "…carry on, switching over automatically in milliseconds." |
| Hero trust chip | "8-year warranty incl. installation & support" | "8-year warranty on inverter & battery" |
| Inside-the-system copy | "switches over in under 20 milliseconds" | "switches over automatically in milliseconds" |
| Energy-flow label | "The brain: switches in under 20 ms" | "The brain: switches over in milliseconds" |
| Energy-flow step 1 | "In under 20 ms the inverter moves the whole house… Nobody notices." | "In milliseconds the inverter moves the backed-up circuits… Most people never notice." |
| Handoff title / lede | "Twenty milliseconds. Faster than a blink." / "checks your power 60 times a second" | "Milliseconds. Faster than a blink." / "watches your power constantly" |
| Handoff step 2 | "< 20 ms … Faster than lights can flicker. Modems, computers and clocks don't notice." | "Milliseconds … Fast enough that most modems, computers and clocks keep running." |
| Handoff step 3 | "rides out most long outages" | "stretches your backup through long outages, depending on sun and use" |
| System builder warranty + fine print | "8-year warranty, including installation and support" / "with solar, most outages are ridden out entirely" | "8-year Firefly warranty; installation covered for 2 years" / "solar can extend them, depending on sun and use" |
| Proof stats | "8-year warranty on inverter and battery, including installation and support"; "6,000+ cycles LiFePO₄" | "…plus 2 years on installation and local support"; "6,000+ cycles, manufacturer-rated LiFePO₄" |
| Install step | "backed by an 8-year warranty and support" | "backed by an 8-year equipment warranty and local support" |
| FAQ: system operation | "monitoring it 60 times per second" | "continuously monitoring it" |
| FAQ: CFE bill | (no caveat) | Adds: savings are estimates, depend on usage, weather and CFE tariffs, not guaranteed |
| FAQ: warranty table | Inverter/battery "parts, labor and after-sales support"; panels "typically 25 years" | Firefly warranty rows + new "Installation workmanship: 2 years" row; panels "typically 15–25 years (manufacturer)"; link to the full warranty |
| Structured data | "switching over in under 20 milliseconds" + `Switchover time: <20 ms` | "switching over automatically in milliseconds"; property removed |
| Unused legacy keys (`en.json`/`es.json`: hero chip, trust stat, flow step, defense stats) | "<20ms" | "milliseconds" (kept consistent; not rendered today) |

Not changed: runtime figures (~24 h / ~14 h) are already labeled estimates; the FAQ's tariff explanation ("excedente can be 3–4× more expensive") reflects CFE's published tariff tiers but should be re-checked against the current Tarifa 1 schedule.

## 4. Reviews, testimonials and images

- **Testimonials/reviews:** none on any live page (PRODUCT.md: "No real testimonials yet"). Nothing to flag.
- **Images whose rights are unclear:**
  - Hero film and its stills (`assets/video/hero*.mp4`, `hero-start.webp`, `hero-end*.webp`): AI-generated (Higgsfield) with real product photos composited in. Confirm the Higgsfield plan grants commercial use.
  - `assets/photos/hero-dusk*.{jpg,webp}` (closing section background), `industrial-hero.*` (home business teaser and `/industrial`), `install-exterior.webp`, `install-entry.webp`, `proof-*.jpg`, `sma-grid-on.jpg`: origin not recorded in the repo (photo or generated?).
  - `assets/equipment/installs/install-1..5`: real customer installs. Confirm each homeowner agreed to their home being shown (image and privacy).
  - `assets/equipment/lineup/*.webp`, `inverter-12kw.png`, `battery-16kwh.png`, `diagram/*.webp`: confirm they are Firefly's own or supplier images Firefly may use.

## 5. Accessibility check (WCAG 2.2 AA, this pass)

| Item | Result |
|---|---|
| Alt text | Meaningful images have alt text (install photos, closing frame, hero film has an aria description). Decorative images (`alt=""`) sit inside labelled groups. The four install photos share one alt text; distinct descriptions would be better. |
| Contrast | Body text, footer (8.7:1), legal pages (≥ 6:1), consent banner and links pass. Field borders and the business focus ring fixed (see gap 11). |
| Keyboard | Banner buttons, footer "Cookie preferences" button, checkboxes and legal-page tabs are native controls with visible focus. |
| Labels | Every new control has a visible text label; the required checkbox is marked `*` and `aria-required`. |
| Button text | "Aceptar / Rechazar", "Enviar mis datos", "Solicitar mi evaluación" are explicit. |

## 6. Short notice (aviso simplificado), as shown beside each form

> **ES:** Nordic Elevators, S.A.S. de C.V. (Firefly Energy) usará tus datos para preparar tu propuesta y contactarte sobre ella. Puedes ejercer tus derechos ARCO y conocer el aviso completo en nuestro Aviso de privacidad. ☐ He leído y acepto el Aviso de privacidad. * ☐ Quiero recibir novedades y promociones de Firefly por WhatsApp o correo (opcional, puedes darte de baja cuando quieras).
>
> **EN:** Nordic Elevators, S.A.S. de C.V. (Firefly Energy) will use your details to prepare your proposal and contact you about it. You can exercise your ARCO rights and read the full notice in our Privacy notice. ☐ I have read and accept the Privacy notice. * ☐ Send me Firefly news and offers by WhatsApp or email (optional; unsubscribe any time).

## 7. Could not confirm

- Datasheet figures for switchover time and battery cycle life (no datasheet in the website repo or CRM product specs).
- Image provenance and licences (section 4) and homeowner consent for install photos.
- Whether installers/dealers are separate legal entities; which email provider handles sma@; where n8n runs.
- Current wording of the 2025 LFPDPPP's implementing rules and the competent authority's name (drafted from the law as published; lawyer to verify).

## 8. How this was tested

- `npm run build` (16 pages) and `vitest` (56 tests, incl. new `consent.test.ts`) pass.
- Playwright against a local build with all outbound requests blocked except fonts: proposal submit is disabled until the acknowledgment is ticked (ES/EN, 390/1280).
- Consent: the built site served under a simulated `https://fireflyenergy.mx` origin, every third-party request recorded and aborted. Before choice: 0. After Reject and reload: 0. After Accept: `googletagmanager.com/gtag/js`.
- No form was submitted to any real endpoint.
- Screenshots: `docs/compliance-preview/` (`{es,en}-{390,1280}-*.png`).
