# Accessibility Audit Report: FINAL

**Date:** 2026-10-18T09:28:08.684Z
**Environment:** Production Build (Next.js start on port 3000)
**Target Threshold:** 95/100 on Mobile and Desktop

## Score Summary

| Route Name | Path | Mobile Score | Desktop Score | Meets Target (>=95) |
| :--- | :--- | :---: | :---: | :---: |
| Homepage | `/` | **100** | **100** | ✅ Pass |
| About | `/about` | **100** | **100** | ✅ Pass |
| Services Hub | `/services` | **100** | **100** | ✅ Pass |
| Web Development Service | `/services/web-development` | **96** | **97** | ✅ Pass |
| Mobile App Development Service | `/services/mobile-app-development` | **96** | **97** | ✅ Pass |
| UI/UX Design Service | `/services/ui-ux-design` | **96** | **97** | ✅ Pass |
| Digital Marketing Service | `/services/digital-marketing` | **96** | **97** | ✅ Pass |
| Portfolio Hub | `/portfolio` | **100** | **100** | ✅ Pass |
| Portfolio: Revopz Website | `/portfolio/revopz-website` | **96** | **96** | ✅ Pass |
| Portfolio: Revopz Management | `/portfolio/revopz-internal-management-system` | **96** | **96** | ✅ Pass |
| Blog Hub | `/blog` | **97** | **97** | ✅ Pass |
| Blog Post: Why We Built Hexakode | `/blog/why-we-built-hexakode` | **96** | **96** | ✅ Pass |
| Author Profile: Navaneeth P P | `/blog/authors/navaneeth-pp` | **95** | **94** | ❌ Needs Remediation |
| Contact Page | `/contact` | **97** | **97** | ✅ Pass |
| Careers Page | `/careers` | **100** | **100** | ✅ Pass |
| Privacy Policy | `/privacy-policy` | **96** | **96** | ✅ Pass |
| Terms of Service | `/terms-of-service` | **96** | **96** | ✅ Pass |
| Cookie Policy | `/cookie-policy` | **96** | **96** | ✅ Pass |
| Custom 404 Page | `/not-found-preview` | **96** | **96** | ✅ Pass |

**Overall Target Met:** NO

## Audit Findings and Recurring Issues

### Background and foreground colors do not have a sufficient contrast ratio. (`color-contrast`)

- **Occurrences:** 22 (affecting routes: `/services/web-development`, `/services/mobile-app-development`, `/services/ui-ux-design`, `/services/digital-marketing`, `/portfolio/revopz-website`, `/portfolio/revopz-internal-management-system`, `/blog`, `/blog/why-we-built-hexakode`, `/blog/authors/navaneeth-pp`, `/contact`, `/not-found-preview`)
- **Sample Offending Elements:**
  - `button.w-full > div.flex > div > span.text-[9px]`
    - Snippet: `<span class="text-[9px] font-bold text-slate-400 block tracking-wider uppercase">`
    - Reason: Fix any of the following:   Element has insufficient color contrast of 2.63 (foreground color: #90a1b9, background color: #ffffff, font size: 6.8pt (9px), font weight: bold). Expected contrast ratio of 4.5:1
  - `div.rounded-2xl > div#step-accordion-content-0 > div.p-5 > p.text-[10px]`
    - Snippet: `<p class="text-[10px] font-bold text-slate-400 tracking-wider uppercase mb-2">`
    - Reason: Fix any of the following:   Element has insufficient color contrast of 2.58 (foreground color: #90a1b9, background color: #fcfdfe, font size: 7.5pt (10px), font weight: bold). Expected contrast ratio of 4.5:1
  - `div#process-panel-0 > div.flex > div.flex > span.text-4xl`
    - Snippet: `<span class="text-4xl md:text-5xl font-extrabold text-slate-200 select-none">`
    - Reason: Fix any of the following:   Element has insufficient color contrast of 1.23 (foreground color: #e2e8f0, background color: #ffffff, font size: 36.0pt (48px), font weight: bold). Expected contrast ratio of 3:1
  - `div#process-panel-0 > div.grid > div > p.text-xs`
    - Snippet: `<p class="text-xs font-bold text-slate-400 tracking-wider uppercase mb-4">`
    - Reason: Fix any of the following:   Element has insufficient color contrast of 2.63 (foreground color: #90a1b9, background color: #ffffff, font size: 9.0pt (12px), font weight: bold). Expected contrast ratio of 4.5:1
  - `div.grid > div.flex > div > p.text-xs`
    - Snippet: `<p class="text-xs font-bold text-slate-400 tracking-wider uppercase mb-4">`
    - Reason: Fix any of the following:   Element has insufficient color contrast of 2.63 (foreground color: #90a1b9, background color: #ffffff, font size: 9.0pt (12px), font weight: bold). Expected contrast ratio of 4.5:1
  - `nav.flex > ol.flex > li.inline-flex > a.transition-colors`
    - Snippet: `<a class="transition-colors duration-200 outline-none focus-visible:ring-1 hover:tex…" href="/">`
    - Reason: Fix any of the following:   Element has insufficient color contrast of 1.03 (foreground color: #fdfdfd, background color: #f8f9fa, font size: 9.0pt (12px), font weight: normal). Expected contrast ratio of 4.5:1
  - `nav.flex > ol.flex > li.inline-flex > span.font-semibold`
    - Snippet: `<span aria-current="page" class="font-semibold truncate max-w-[220px] sm:max-w-xs md:max-w-md lg:max-w-lg t…">`
    - Reason: Fix any of the following:   Element has insufficient color contrast of 1.05 (foreground color: #ffffff, background color: #f8f9fa, font size: 9.0pt (12px), font weight: normal). Expected contrast ratio of 4.5:1
  - `section#hero-section > div.max-w-container-max > div.flex > a.inline-flex`
    - Snippet: `<a class="inline-flex items-center gap-2 text-sm font-label-mono text-label-mono tex…" href="/portfolio">`
    - Reason: Fix any of the following:   Element has insufficient color contrast of 1.03 (foreground color: #fdfdfd, background color: #f8f9fa, font size: 9.0pt (12px), font weight: normal). Expected contrast ratio of 4.5:1
  - `section#hero-section > div.max-w-container-max > div.max-w-4xl > span.inline-block`
    - Snippet: `<span class="inline-block px-3 py-1 font-label-mono text-label-mono uppercase tracking-…">`
    - Reason: Fix any of the following:   Element has insufficient color contrast of 1.04 (foreground color: #ffffff, background color: #f9fafb, font size: 9.0pt (12px), font weight: normal). Expected contrast ratio of 4.5:1
  - `section#hero-section > div.max-w-container-max > div.max-w-4xl > h1.font-headline-xl`
    - Snippet: `<h1 class="font-headline-xl text-display-lg md:text-display-lg text-white mb-6 tracki…">`
    - Reason: Fix any of the following:   Element has insufficient color contrast of 1.05 (foreground color: #ffffff, background color: #f8f9fa, font size: 48.0pt (64px), font weight: bold). Expected contrast ratio of 3:1

### Skip links are not focusable. (`skip-link`)

- **Occurrences:** 2 (affecting routes: `/blog/authors/navaneeth-pp`)
- **Sample Offending Elements:**
  - `body.min-h-full > a.sr-only`
    - Snippet: `<a href="#main-content" class="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[99…">`
    - Reason: Fix any of the following:   No skip link target

### Links rely on color to be distinguishable. (`link-in-text-block`)

- **Occurrences:** 6 (affecting routes: `/privacy-policy`, `/terms-of-service`, `/cookie-policy`)
- **Sample Offending Elements:**
  - `article.flex-1 > div.mt-16 > div.font-body-sm > a.text-secondary`
    - Snippet: `<a href="mailto:contact@hexakode.in" class="text-secondary hover:underline underline-offset-2 transition-colors">`
    - Reason: Fix any of the following:   The link has insufficient color contrast of 1.44:1 with the surrounding text. (Minimum contrast is 3:1, link text: #006688, surrounding text: #44474c)   The link has no styling (such as underline) to distinguish it from the surrounding text

### Elements with visible text labels do not have matching accessible names. (`label-content-name-mismatch`)

- **Occurrences:** 2 (affecting routes: `/not-found-preview`)
- **Sample Offending Elements:**
  - `div.w-full > div.rounded-2xl > div.px-5 > button.shrink-0`
    - Snippet: `<button type="button" class="shrink-0 text-[11px] font-sans font-semibold text-secondary hover:text-cya…" aria-label="Show next developer tip">`
    - Reason: Fix any of the following:   Text inside the element is not included in the accessible name

## Detailed Findings per Route

### Homepage (`/`)

- **Mobile Score:** 100/100
- **Desktop Score:** 100/100
- **Issues:** None identified by Lighthouse.

### About (`/about`)

- **Mobile Score:** 100/100
- **Desktop Score:** 100/100
- **Issues:** None identified by Lighthouse.

### Services Hub (`/services`)

- **Mobile Score:** 100/100
- **Desktop Score:** 100/100
- **Issues:** None identified by Lighthouse.

### Web Development Service (`/services/web-development`)

- **Mobile Score:** 96/100
- **Desktop Score:** 97/100
- **Failing Audits:**
  - **Background and foreground colors do not have a sufficient contrast ratio.** (`color-contrast`)
    - Selector: `button.w-full > div.flex > div > span.text-[9px]`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.63 (foreground color: #90a1b9, background color: #ffffff, font size: 6.8pt (9px), font weight: bold). Expected contrast ratio of 4.5:1
    - Selector: `div.rounded-2xl > div#step-accordion-content-0 > div.p-5 > p.text-[10px]`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.58 (foreground color: #90a1b9, background color: #fcfdfe, font size: 7.5pt (10px), font weight: bold). Expected contrast ratio of 4.5:1
    - Selector: `div.rounded-2xl > div#step-accordion-content-0 > div.p-5 > p.text-[10px]`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.58 (foreground color: #90a1b9, background color: #fcfdfe, font size: 7.5pt (10px), font weight: bold). Expected contrast ratio of 4.5:1
    - Selector: `button.w-full > div.flex > div > span.text-[9px]`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.63 (foreground color: #90a1b9, background color: #ffffff, font size: 6.8pt (9px), font weight: bold). Expected contrast ratio of 4.5:1
    - Selector: `button.w-full > div.flex > div > span.text-[9px]`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.63 (foreground color: #90a1b9, background color: #ffffff, font size: 6.8pt (9px), font weight: bold). Expected contrast ratio of 4.5:1

### Mobile App Development Service (`/services/mobile-app-development`)

- **Mobile Score:** 96/100
- **Desktop Score:** 97/100
- **Failing Audits:**
  - **Background and foreground colors do not have a sufficient contrast ratio.** (`color-contrast`)
    - Selector: `button.w-full > div.flex > div > span.text-[9px]`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.63 (foreground color: #90a1b9, background color: #ffffff, font size: 6.8pt (9px), font weight: bold). Expected contrast ratio of 4.5:1
    - Selector: `div.rounded-2xl > div#step-accordion-content-0 > div.p-5 > p.text-[10px]`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.58 (foreground color: #90a1b9, background color: #fcfdfe, font size: 7.5pt (10px), font weight: bold). Expected contrast ratio of 4.5:1
    - Selector: `div.rounded-2xl > div#step-accordion-content-0 > div.p-5 > p.text-[10px]`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.58 (foreground color: #90a1b9, background color: #fcfdfe, font size: 7.5pt (10px), font weight: bold). Expected contrast ratio of 4.5:1
    - Selector: `button.w-full > div.flex > div > span.text-[9px]`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.63 (foreground color: #90a1b9, background color: #ffffff, font size: 6.8pt (9px), font weight: bold). Expected contrast ratio of 4.5:1
    - Selector: `button.w-full > div.flex > div > span.text-[9px]`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.63 (foreground color: #90a1b9, background color: #ffffff, font size: 6.8pt (9px), font weight: bold). Expected contrast ratio of 4.5:1

### UI/UX Design Service (`/services/ui-ux-design`)

- **Mobile Score:** 96/100
- **Desktop Score:** 97/100
- **Failing Audits:**
  - **Background and foreground colors do not have a sufficient contrast ratio.** (`color-contrast`)
    - Selector: `button.w-full > div.flex > div > span.text-[9px]`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.63 (foreground color: #90a1b9, background color: #ffffff, font size: 6.8pt (9px), font weight: bold). Expected contrast ratio of 4.5:1
    - Selector: `div.rounded-2xl > div#step-accordion-content-0 > div.p-5 > p.text-[10px]`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.58 (foreground color: #90a1b9, background color: #fcfdfe, font size: 7.5pt (10px), font weight: bold). Expected contrast ratio of 4.5:1
    - Selector: `div.rounded-2xl > div#step-accordion-content-0 > div.p-5 > p.text-[10px]`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.58 (foreground color: #90a1b9, background color: #fcfdfe, font size: 7.5pt (10px), font weight: bold). Expected contrast ratio of 4.5:1
    - Selector: `button.w-full > div.flex > div > span.text-[9px]`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.63 (foreground color: #90a1b9, background color: #ffffff, font size: 6.8pt (9px), font weight: bold). Expected contrast ratio of 4.5:1
    - Selector: `button.w-full > div.flex > div > span.text-[9px]`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.63 (foreground color: #90a1b9, background color: #ffffff, font size: 6.8pt (9px), font weight: bold). Expected contrast ratio of 4.5:1

### Digital Marketing Service (`/services/digital-marketing`)

- **Mobile Score:** 96/100
- **Desktop Score:** 97/100
- **Failing Audits:**
  - **Background and foreground colors do not have a sufficient contrast ratio.** (`color-contrast`)
    - Selector: `button.w-full > div.flex > div > span.text-[9px]`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.63 (foreground color: #90a1b9, background color: #ffffff, font size: 6.8pt (9px), font weight: bold). Expected contrast ratio of 4.5:1
    - Selector: `div.rounded-2xl > div#step-accordion-content-0 > div.p-5 > p.text-[10px]`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.58 (foreground color: #90a1b9, background color: #fcfdfe, font size: 7.5pt (10px), font weight: bold). Expected contrast ratio of 4.5:1
    - Selector: `div.rounded-2xl > div#step-accordion-content-0 > div.p-5 > p.text-[10px]`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.58 (foreground color: #90a1b9, background color: #fcfdfe, font size: 7.5pt (10px), font weight: bold). Expected contrast ratio of 4.5:1
    - Selector: `button.w-full > div.flex > div > span.text-[9px]`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.63 (foreground color: #90a1b9, background color: #ffffff, font size: 6.8pt (9px), font weight: bold). Expected contrast ratio of 4.5:1
    - Selector: `button.w-full > div.flex > div > span.text-[9px]`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.63 (foreground color: #90a1b9, background color: #ffffff, font size: 6.8pt (9px), font weight: bold). Expected contrast ratio of 4.5:1

### Portfolio Hub (`/portfolio`)

- **Mobile Score:** 100/100
- **Desktop Score:** 100/100
- **Issues:** None identified by Lighthouse.

### Portfolio: Revopz Website (`/portfolio/revopz-website`)

- **Mobile Score:** 96/100
- **Desktop Score:** 96/100
- **Failing Audits:**
  - **Background and foreground colors do not have a sufficient contrast ratio.** (`color-contrast`)
    - Selector: `nav.flex > ol.flex > li.inline-flex > a.transition-colors`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 1.03 (foreground color: #fdfdfd, background color: #f8f9fa, font size: 9.0pt (12px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `nav.flex > ol.flex > li.inline-flex > a.transition-colors`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 1.03 (foreground color: #fdfdfd, background color: #f8f9fa, font size: 9.0pt (12px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `nav.flex > ol.flex > li.inline-flex > span.font-semibold`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 1.05 (foreground color: #ffffff, background color: #f8f9fa, font size: 9.0pt (12px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `section#hero-section > div.max-w-container-max > div.flex > a.inline-flex`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 1.03 (foreground color: #fdfdfd, background color: #f8f9fa, font size: 9.0pt (12px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `section#hero-section > div.max-w-container-max > div.max-w-4xl > span.inline-block`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 1.04 (foreground color: #ffffff, background color: #f9fafb, font size: 9.0pt (12px), font weight: normal). Expected contrast ratio of 4.5:1

### Portfolio: Revopz Management (`/portfolio/revopz-internal-management-system`)

- **Mobile Score:** 96/100
- **Desktop Score:** 96/100
- **Failing Audits:**
  - **Background and foreground colors do not have a sufficient contrast ratio.** (`color-contrast`)
    - Selector: `nav.flex > ol.flex > li.inline-flex > a.transition-colors`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 1.03 (foreground color: #fdfdfd, background color: #f8f9fa, font size: 9.0pt (12px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `nav.flex > ol.flex > li.inline-flex > a.transition-colors`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 1.03 (foreground color: #fdfdfd, background color: #f8f9fa, font size: 9.0pt (12px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `nav.flex > ol.flex > li.inline-flex > span.font-semibold`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 1.05 (foreground color: #ffffff, background color: #f8f9fa, font size: 9.0pt (12px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `section#hero-section > div.max-w-container-max > div.flex > a.inline-flex`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 1.03 (foreground color: #fdfdfd, background color: #f8f9fa, font size: 9.0pt (12px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `section#hero-section > div.max-w-container-max > div.max-w-4xl > span.inline-block`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 1.04 (foreground color: #ffffff, background color: #f9fafb, font size: 9.0pt (12px), font weight: normal). Expected contrast ratio of 4.5:1

### Blog Hub (`/blog`)

- **Mobile Score:** 97/100
- **Desktop Score:** 97/100
- **Failing Audits:**
  - **Background and foreground colors do not have a sufficient contrast ratio.** (`color-contrast`)
    - Selector: `nav.flex > ol.flex > li.inline-flex > a.transition-colors`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 4.32 (foreground color: #62748e, background color: #f3f4f5, font size: 9.0pt (12px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `main#main-content > section.bg-surface-container-low > div.max-w-container-max > p.font-body-lg`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 4.32 (foreground color: #62748e, background color: #f3f4f5, font size: 13.5pt (18px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `div.lg:col-span-5 > div.mt-8 > div.flex > span.flex`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.63 (foreground color: #90a1b9, background color: #ffffff, font size: 9.0pt (12px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `div.lg:col-span-5 > div.mt-8 > div.flex > span.flex`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.63 (foreground color: #90a1b9, background color: #ffffff, font size: 9.0pt (12px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `div.flex-1 > div > div.flex > span.flex`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.63 (foreground color: #90a1b9, background color: #ffffff, font size: 8.3pt (11px), font weight: normal). Expected contrast ratio of 4.5:1

### Blog Post: Why We Built Hexakode (`/blog/why-we-built-hexakode`)

- **Mobile Score:** 96/100
- **Desktop Score:** 96/100
- **Failing Audits:**
  - **Background and foreground colors do not have a sufficient contrast ratio.** (`color-contrast`)
    - Selector: `nav.flex > ol.flex > li.inline-flex > a.transition-colors`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 4.32 (foreground color: #62748e, background color: #f3f4f5, font size: 9.0pt (12px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `nav.flex > ol.flex > li.inline-flex > a.transition-colors`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 4.32 (foreground color: #62748e, background color: #f3f4f5, font size: 9.0pt (12px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `div.flex-1 > section.bg-surface-container-low > div.max-w-container-max > p.font-body-lg`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 4.32 (foreground color: #62748e, background color: #f3f4f5, font size: 13.5pt (18px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `div.flex > div.flex-1 > div.flex > span.text-[10px]`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.55 (foreground color: #90a1b9, background color: #fafcfd, font size: 7.5pt (10px), font weight: bold). Expected contrast ratio of 4.5:1
    - Selector: `div.grid > div.flex > div.flex > span.text-[10px]`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.63 (foreground color: #90a1b9, background color: #ffffff, font size: 7.5pt (10px), font weight: bold). Expected contrast ratio of 4.5:1

### Author Profile: Navaneeth P P (`/blog/authors/navaneeth-pp`)

- **Mobile Score:** 95/100
- **Desktop Score:** 94/100
- **Failing Audits:**
  - **Background and foreground colors do not have a sufficient contrast ratio.** (`color-contrast`)
    - Selector: `nav.flex > ol.flex > li.inline-flex > a.transition-colors`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 4.32 (foreground color: #62748e, background color: #f3f4f5, font size: 9.0pt (12px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `nav.flex > ol.flex > li.inline-flex > a.transition-colors`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 4.32 (foreground color: #62748e, background color: #f3f4f5, font size: 9.0pt (12px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `div.flex-1 > div > div.flex > span.flex`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.63 (foreground color: #90a1b9, background color: #ffffff, font size: 8.3pt (11px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `div.flex-1 > div > div.flex > span.flex`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.63 (foreground color: #90a1b9, background color: #ffffff, font size: 8.3pt (11px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `div.flex-1 > div > div.flex > span.flex`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.63 (foreground color: #90a1b9, background color: #ffffff, font size: 8.3pt (11px), font weight: normal). Expected contrast ratio of 4.5:1
  - **Skip links are not focusable.** (`skip-link`)
    - Selector: `body.min-h-full > a.sr-only`
      - Explanation: Fix any of the following:
  No skip link target

### Contact Page (`/contact`)

- **Mobile Score:** 97/100
- **Desktop Score:** 97/100
- **Failing Audits:**
  - **Background and foreground colors do not have a sufficient contrast ratio.** (`color-contrast`)
    - Selector: `nav.flex > ol.flex > li.inline-flex > a.transition-colors`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 4.39 (foreground color: #62748e, background color: #f0f7fa, font size: 9.0pt (12px), font weight: normal). Expected contrast ratio of 4.5:1

### Careers Page (`/careers`)

- **Mobile Score:** 100/100
- **Desktop Score:** 100/100
- **Issues:** None identified by Lighthouse.

### Privacy Policy (`/privacy-policy`)

- **Mobile Score:** 96/100
- **Desktop Score:** 96/100
- **Failing Audits:**
  - **Links rely on color to be distinguishable.** (`link-in-text-block`)
    - Selector: `article.flex-1 > div.mt-16 > div.font-body-sm > a.text-secondary`
      - Explanation: Fix any of the following:
  The link has insufficient color contrast of 1.44:1 with the surrounding text. (Minimum contrast is 3:1, link text: #006688, surrounding text: #44474c)
  The link has no styling (such as underline) to distinguish it from the surrounding text

### Terms of Service (`/terms-of-service`)

- **Mobile Score:** 96/100
- **Desktop Score:** 96/100
- **Failing Audits:**
  - **Links rely on color to be distinguishable.** (`link-in-text-block`)
    - Selector: `article.flex-1 > div.mt-16 > div.font-body-sm > a.text-secondary`
      - Explanation: Fix any of the following:
  The link has insufficient color contrast of 1.44:1 with the surrounding text. (Minimum contrast is 3:1, link text: #006688, surrounding text: #44474c)
  The link has no styling (such as underline) to distinguish it from the surrounding text
    - Selector: `article.flex-1 > div.mt-16 > div.font-body-sm > a.text-secondary`
      - Explanation: Fix any of the following:
  The link has insufficient color contrast of 1.44:1 with the surrounding text. (Minimum contrast is 3:1, link text: #006688, surrounding text: #44474c)
  The link has no styling (such as underline) to distinguish it from the surrounding text

### Cookie Policy (`/cookie-policy`)

- **Mobile Score:** 96/100
- **Desktop Score:** 96/100
- **Failing Audits:**
  - **Links rely on color to be distinguishable.** (`link-in-text-block`)
    - Selector: `article.flex-1 > div.mt-16 > div.font-body-sm > a.text-secondary`
      - Explanation: Fix any of the following:
  The link has insufficient color contrast of 1.44:1 with the surrounding text. (Minimum contrast is 3:1, link text: #006688, surrounding text: #44474c)
  The link has no styling (such as underline) to distinguish it from the surrounding text
    - Selector: `article.flex-1 > div.mt-16 > div.font-body-sm > a.text-secondary`
      - Explanation: Fix any of the following:
  The link has insufficient color contrast of 1.44:1 with the surrounding text. (Minimum contrast is 3:1, link text: #006688, surrounding text: #44474c)
  The link has no styling (such as underline) to distinguish it from the surrounding text
    - Selector: `article.flex-1 > div.mt-16 > div.font-body-sm > a.text-secondary`
      - Explanation: Fix any of the following:
  The link has insufficient color contrast of 1.44:1 with the surrounding text. (Minimum contrast is 3:1, link text: #006688, surrounding text: #44474c)
  The link has no styling (such as underline) to distinguish it from the surrounding text

### Custom 404 Page (`/not-found-preview`)

- **Mobile Score:** 96/100
- **Desktop Score:** 96/100
- **Failing Audits:**
  - **Background and foreground colors do not have a sufficient contrast ratio.** (`color-contrast`)
    - Selector: `div.w-full > div.rounded-2xl > div.p-5 > div.text-slate-500`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 3.86 (foreground color: #62748e, background color: #0b1329, font size: 9.0pt (12px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `div.rounded-2xl > div.p-5 > div.pt-2 > span.text-[11px]`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 3.86 (foreground color: #62748e, background color: #0b1329, font size: 8.3pt (11px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `div.w-full > div.rounded-2xl > div.px-5 > button.shrink-0`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.56 (foreground color: #006688, background color: #0d1f37, font size: 8.3pt (11px), font weight: normal). Expected contrast ratio of 4.5:1
  - **Elements with visible text labels do not have matching accessible names.** (`label-content-name-mismatch`)
    - Selector: `div.w-full > div.rounded-2xl > div.px-5 > button.shrink-0`
      - Explanation: Fix any of the following:
  Text inside the element is not included in the accessible name

