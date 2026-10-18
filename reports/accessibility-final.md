# Accessibility Audit Report: FINAL

**Date:** 2026-10-18T10:36:08.461Z
**Environment:** Production Build (Next.js start on port 3000)
**Target Threshold:** 95/100 on Mobile and Desktop

## Score Summary

| Route Name | Path | Mobile Score | Desktop Score | Meets Target (>=95) |
| :--- | :--- | :---: | :---: | :---: |
| Homepage | `/` | **100** | **100** | ✅ Pass |
| About | `/about` | **100** | **100** | ✅ Pass |
| Services Hub | `/services` | **100** | **100** | ✅ Pass |
| Web Development Service | `/services/web-development` | **100** | **97** | ✅ Pass |
| Mobile App Development Service | `/services/mobile-app-development` | **100** | **97** | ✅ Pass |
| UI/UX Design Service | `/services/ui-ux-design` | **100** | **97** | ✅ Pass |
| Digital Marketing Service | `/services/digital-marketing` | **100** | **97** | ✅ Pass |
| Portfolio Hub | `/portfolio` | **100** | **100** | ✅ Pass |
| Portfolio: Revopz Website | `/portfolio/revopz-website` | **96** | **96** | ✅ Pass |
| Portfolio: Revopz Management | `/portfolio/revopz-internal-management-system` | **96** | **96** | ✅ Pass |
| Blog Hub | `/blog` | **97** | **97** | ✅ Pass |
| Blog Post: Why We Built Hexakode | `/blog/why-we-built-hexakode` | **96** | **96** | ✅ Pass |
| Author Profile: Navaneeth P P | `/blog/authors/navaneeth-pp` | **100** | **100** | ✅ Pass |
| Contact Page | `/contact` | **100** | **100** | ✅ Pass |
| Careers Page | `/careers` | **100** | **100** | ✅ Pass |
| Privacy Policy | `/privacy-policy` | **96** | **96** | ✅ Pass |
| Terms of Service | `/terms-of-service` | **96** | **96** | ✅ Pass |
| Cookie Policy | `/cookie-policy` | **96** | **96** | ✅ Pass |
| Custom 404 Page | `/not-found-preview` | **100** | **100** | ✅ Pass |

**Overall Target Met:** YES

## Audit Findings and Recurring Issues

### Background and foreground colors do not have a sufficient contrast ratio. (`color-contrast`)

- **Occurrences:** 12 (affecting routes: `/services/web-development`, `/services/mobile-app-development`, `/services/ui-ux-design`, `/services/digital-marketing`, `/portfolio/revopz-website`, `/portfolio/revopz-internal-management-system`, `/blog`, `/blog/why-we-built-hexakode`)
- **Sample Offending Elements:**
  - `div#process-panel-0 > div.flex > div.flex > span.text-4xl`
    - Snippet: `<span class="text-4xl md:text-5xl font-extrabold text-slate-200 select-none" aria-hidden="true">`
    - Reason: Fix any of the following:   Element has insufficient color contrast of 1.23 (foreground color: #e2e8f0, background color: #ffffff, font size: 36.0pt (48px), font weight: bold). Expected contrast ratio of 3:1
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
  - `section#hero-section > div.max-w-container-max > div.max-w-4xl > p.font-body-lg`
    - Snippet: `<p class="font-body-lg text-body-lg text-white/80 max-w-3xl leading-relaxed drop-sha…">`
    - Reason: Fix any of the following:   Element has insufficient color contrast of 1.04 (foreground color: #fefefe, background color: #f8f9fa, font size: 13.5pt (18px), font weight: normal). Expected contrast ratio of 4.5:1
  - `section#hero-section > div.max-w-container-max > div#scroll-indicator > span.font-label-mono`
    - Snippet: `<span class="font-label-mono text-[9px] uppercase tracking-widest">`
    - Reason: Fix any of the following:   Element has insufficient color contrast of 1.03 (foreground color: #fcfdfd, background color: #f8f9fa, font size: 6.8pt (9px), font weight: normal). Expected contrast ratio of 4.5:1
  - `div.lg:col-span-8 > div.flex > div > p.font-body-sm`
    - Snippet: `<p class="font-body-sm text-xs text-on-surface-variant/70 pl-5">`
    - Reason: Fix any of the following:   Element has insufficient color contrast of 4.06 (foreground color: #7c7e82, background color: #ffffff, font size: 9.0pt (12px), font weight: normal). Expected contrast ratio of 4.5:1
  - `main#main-content > section.bg-surface-container-low > div.max-w-container-max > p.font-body-lg`
    - Snippet: `<p class="font-body-lg text-body-lg text-slate-500 max-w-2xl leading-relaxed">`
    - Reason: Fix any of the following:   Element has insufficient color contrast of 4.32 (foreground color: #62748e, background color: #f3f4f5, font size: 13.5pt (18px), font weight: normal). Expected contrast ratio of 4.5:1

### Elements with visible text labels do not have matching accessible names. (`label-content-name-mismatch`)

- **Occurrences:** 2 (affecting routes: `/blog`)
- **Sample Offending Elements:**
  - `div.group > div.lg:col-span-5 > div.mt-8 > a.inline-flex`
    - Snippet: `<a aria-label="Read featured post: HexaKode's 5 Promises to Clients: What to Expect Befor…" class="inline-flex items-center text-sm font-bold text-navy-dark tracking-wide up…" href="/blog/hexakode-5-client-promises">`
    - Reason: Fix any of the following:   Text inside the element is not included in the accessible name

### Links rely on color to be distinguishable. (`link-in-text-block`)

- **Occurrences:** 6 (affecting routes: `/privacy-policy`, `/terms-of-service`, `/cookie-policy`)
- **Sample Offending Elements:**
  - `article.flex-1 > div.mt-16 > div.font-body-sm > a.text-secondary`
    - Snippet: `<a href="mailto:contact@hexakode.in" class="text-secondary hover:underline underline-offset-2 transition-colors">`
    - Reason: Fix any of the following:   The link has insufficient color contrast of 1.44:1 with the surrounding text. (Minimum contrast is 3:1, link text: #006688, surrounding text: #44474c)   The link has no styling (such as underline) to distinguish it from the surrounding text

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

- **Mobile Score:** 100/100
- **Desktop Score:** 97/100
- **Failing Audits:**
  - **Background and foreground colors do not have a sufficient contrast ratio.** (`color-contrast`)
    - Selector: `div#process-panel-0 > div.flex > div.flex > span.text-4xl`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 1.23 (foreground color: #e2e8f0, background color: #ffffff, font size: 36.0pt (48px), font weight: bold). Expected contrast ratio of 3:1

### Mobile App Development Service (`/services/mobile-app-development`)

- **Mobile Score:** 100/100
- **Desktop Score:** 97/100
- **Failing Audits:**
  - **Background and foreground colors do not have a sufficient contrast ratio.** (`color-contrast`)
    - Selector: `div#process-panel-0 > div.flex > div.flex > span.text-4xl`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 1.23 (foreground color: #e2e8f0, background color: #ffffff, font size: 36.0pt (48px), font weight: bold). Expected contrast ratio of 3:1

### UI/UX Design Service (`/services/ui-ux-design`)

- **Mobile Score:** 100/100
- **Desktop Score:** 97/100
- **Failing Audits:**
  - **Background and foreground colors do not have a sufficient contrast ratio.** (`color-contrast`)
    - Selector: `div#process-panel-0 > div.flex > div.flex > span.text-4xl`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 1.23 (foreground color: #e2e8f0, background color: #ffffff, font size: 36.0pt (48px), font weight: bold). Expected contrast ratio of 3:1

### Digital Marketing Service (`/services/digital-marketing`)

- **Mobile Score:** 100/100
- **Desktop Score:** 97/100
- **Failing Audits:**
  - **Background and foreground colors do not have a sufficient contrast ratio.** (`color-contrast`)
    - Selector: `div#process-panel-0 > div.flex > div.flex > span.text-4xl`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 1.23 (foreground color: #e2e8f0, background color: #ffffff, font size: 36.0pt (48px), font weight: bold). Expected contrast ratio of 3:1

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
    - Selector: `main#main-content > section.bg-surface-container-low > div.max-w-container-max > p.font-body-lg`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 4.32 (foreground color: #62748e, background color: #f3f4f5, font size: 13.5pt (18px), font weight: normal). Expected contrast ratio of 4.5:1
  - **Elements with visible text labels do not have matching accessible names.** (`label-content-name-mismatch`)
    - Selector: `div.group > div.lg:col-span-5 > div.mt-8 > a.inline-flex`
      - Explanation: Fix any of the following:
  Text inside the element is not included in the accessible name

### Blog Post: Why We Built Hexakode (`/blog/why-we-built-hexakode`)

- **Mobile Score:** 96/100
- **Desktop Score:** 96/100
- **Failing Audits:**
  - **Background and foreground colors do not have a sufficient contrast ratio.** (`color-contrast`)
    - Selector: `div.flex-1 > section.bg-surface-container-low > div.max-w-container-max > p.font-body-lg`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 4.32 (foreground color: #62748e, background color: #f3f4f5, font size: 13.5pt (18px), font weight: normal). Expected contrast ratio of 4.5:1

### Author Profile: Navaneeth P P (`/blog/authors/navaneeth-pp`)

- **Mobile Score:** 100/100
- **Desktop Score:** 100/100
- **Issues:** None identified by Lighthouse.

### Contact Page (`/contact`)

- **Mobile Score:** 100/100
- **Desktop Score:** 100/100
- **Issues:** None identified by Lighthouse.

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

- **Mobile Score:** 100/100
- **Desktop Score:** 100/100
- **Issues:** None identified by Lighthouse.

