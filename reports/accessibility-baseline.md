# Accessibility Audit Report: BASELINE

**Date:** 2026-10-18T08:49:11.420Z
**Environment:** Production Build (Next.js start on port 3000)
**Target Threshold:** 95/100 on Mobile and Desktop

## Score Summary

| Route Name | Path | Mobile Score | Desktop Score | Meets Target (>=95) |
| :--- | :--- | :---: | :---: | :---: |
| Homepage | `/` | **96** | **96** | ✅ Pass |
| About | `/about` | **96** | **96** | ✅ Pass |
| Services Hub | `/services` | **96** | **96** | ✅ Pass |
| Web Development Service | `/services/web-development` | **96** | **97** | ✅ Pass |
| Mobile App Development Service | `/services/mobile-app-development` | **96** | **97** | ✅ Pass |
| UI/UX Design Service | `/services/ui-ux-design` | **96** | **97** | ✅ Pass |
| Digital Marketing Service | `/services/digital-marketing` | **96** | **97** | ✅ Pass |
| Portfolio Hub | `/portfolio` | **96** | **96** | ✅ Pass |
| Portfolio: Revopz Website | `/portfolio/revopz-website` | **96** | **96** | ✅ Pass |
| Portfolio: Revopz Management | `/portfolio/revopz-internal-management-system` | **96** | **96** | ✅ Pass |
| Blog Hub | `/blog` | **96** | **96** | ✅ Pass |
| Blog Post: Why We Built Hexakode | `/blog/why-we-built-hexakode` | **96** | **96** | ✅ Pass |
| Author Profile: Navaneeth P P | `/blog/authors/navaneeth-pp` | **96** | **96** | ✅ Pass |
| Contact Page | `/contact` | **97** | **97** | ✅ Pass |
| Careers Page | `/careers` | **96** | **96** | ✅ Pass |
| Privacy Policy | `/privacy-policy` | **96** | **96** | ✅ Pass |
| Terms of Service | `/terms-of-service` | **96** | **96** | ✅ Pass |
| Cookie Policy | `/cookie-policy` | **96** | **96** | ✅ Pass |
| Custom 404 Page | `/non-existent-page-404-test` | **0** | **0** | ❌ Needs Remediation |

**Overall Target Met:** NO

## Audit Findings and Recurring Issues

### Background and foreground colors do not have a sufficient contrast ratio. (`color-contrast`)

- **Occurrences:** 36 (affecting routes: `/`, `/about`, `/services`, `/services/web-development`, `/services/mobile-app-development`, `/services/ui-ux-design`, `/services/digital-marketing`, `/portfolio`, `/portfolio/revopz-website`, `/portfolio/revopz-internal-management-system`, `/blog`, `/blog/why-we-built-hexakode`, `/blog/authors/navaneeth-pp`, `/contact`, `/careers`, `/privacy-policy`, `/terms-of-service`, `/cookie-policy`)
- **Sample Offending Elements:**
  - `div.px-4 > div.flex > a.flex > span.__className_5b14e4`
    - Snippet: `<span class="__className_5b14e4 text-[1.35rem] md:text-[1.85rem] lg:text-[1.8rem] font-…">`
    - Reason: Fix any of the following:   Element has insufficient color contrast of 3.88 (foreground color: #0284c7, background color: #f8f9fa, font size: 16.2pt (21.6px), font weight: normal). Expected contrast ratio of 4.5:1
  - `section.relative > div.mx-auto > div.lg:col-span-7 > span.inline-flex`
    - Snippet: `<span class="inline-flex items-center px-3.5 py-1.5 rounded-full text-xs font-bold trac…">`
    - Reason: Fix any of the following:   Element has insufficient color contrast of 2.2 (foreground color: #0284c7, background color: #5dcafd, font size: 9.0pt (12px), font weight: bold). Expected contrast ratio of 4.5:1
  - `div.flex > div.pt-4 > div.text-center > span.inline-flex`
    - Snippet: `<span class="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-sem…">`
    - Reason: Fix any of the following:   Element has insufficient color contrast of 2.2 (foreground color: #0284c7, background color: #5dcafd, font size: 9.0pt (12px), font weight: normal). Expected contrast ratio of 4.5:1
  - `div.p-6 > div > div.flex > span.flex`
    - Snippet: `<span class="flex items-center gap-1">`
    - Reason: Fix any of the following:   Element has insufficient color contrast of 2.63 (foreground color: #90a1b9, background color: #ffffff, font size: 7.5pt (10px), font weight: normal). Expected contrast ratio of 4.5:1
  - `footer.bg-primary-container > div.block > div.flex > p.text-on-primary-container/70`
    - Snippet: `<p class="text-on-primary-container/70 max-w-sm mt-3 text-body-sm leading-relaxed">`
    - Reason: Fix any of the following:   Element has insufficient color contrast of 2.97 (foreground color: #586477, background color: #0f172a, font size: 10.5pt (14px), font weight: normal). Expected contrast ratio of 4.5:1
  - `div.flex > ul.flex > li > a.text-on-primary-container/70`
    - Snippet: `<a class="text-on-primary-container/70 hover:text-white transition-colors duration-3…" href="/">`
    - Reason: Fix any of the following:   Element has insufficient color contrast of 2.97 (foreground color: #586477, background color: #0f172a, font size: 10.5pt (14px), font weight: normal). Expected contrast ratio of 4.5:1
  - `div.flex > ul.flex > li.w-full > a.text-on-primary-container/70`
    - Snippet: `<a class="text-on-primary-container/70 hover:text-white transition-colors duration-3…" href="/blog/why-we-built-hexakode">`
    - Reason: Fix any of the following:   Element has insufficient color contrast of 2.97 (foreground color: #586477, background color: #0f172a, font size: 10.5pt (14px), font weight: normal). Expected contrast ratio of 4.5:1
  - `div.flex > div.flex > div.flex > a.hover:text-white`
    - Snippet: `<a href="tel:+919539828694" class="hover:text-white transition-colors duration-200">`
    - Reason: Fix any of the following:   Element has insufficient color contrast of 3.49 (foreground color: #626f82, background color: #0f172a, font size: 10.5pt (14px), font weight: normal). Expected contrast ratio of 4.5:1
  - `div.flex > div.space-y-2 > div.flex > a.hover:text-white`
    - Snippet: `<a href="tel:+919539828694" class="hover:text-white transition-colors duration-200">`
    - Reason: Fix any of the following:   Element has insufficient color contrast of 3.49 (foreground color: #626f82, background color: #0f172a, font size: 10.5pt (14px), font weight: normal). Expected contrast ratio of 4.5:1
  - `div > ul.space-y-4 > li > a.text-on-primary-container/70`
    - Snippet: `<a class="text-on-primary-container/70 hover:text-white transition-colors duration-3…" href="/services/web-development">`
    - Reason: Fix any of the following:   Element has insufficient color contrast of 2.97 (foreground color: #586477, background color: #0f172a, font size: 10.5pt (14px), font weight: normal). Expected contrast ratio of 4.5:1

### Elements with visible text labels do not have matching accessible names. (`label-content-name-mismatch`)

- **Occurrences:** 2 (affecting routes: `/blog/authors/navaneeth-pp`)
- **Sample Offending Elements:**
  - `div.max-w-container-max > div.space-y-4 > div.pt-2 > a.inline-flex`
    - Snippet: `<a target="_blank" rel="noopener noreferrer" aria-label="Connect with Navaneeth P P on LinkedIn" class="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 bg-whi…" href="https://www.linkedin.com/in/navaneethpp/">`
    - Reason: Fix any of the following:   Text inside the element is not included in the accessible name

### Command failed: export PATH="/home/navaneeth/.nvm/versions/node/v24.14.0/bin:$PATH" && npx lighthouse "http://localhost:3000/non-existent-page-404-test" --only-categories=accessibility --output=json --chrome-flags="--headless=new --no-sandbox --disable-gpu" --quiet > "/tmp/lh-1792313335143-6lzhsby4vh9.json" 2>/dev/null (`audit-failed`)

- **Occurrences:** 2 (affecting routes: `/non-existent-page-404-test`)
- **Sample Offending Elements:**

## Detailed Findings per Route

### Homepage (`/`)

- **Mobile Score:** 96/100
- **Desktop Score:** 96/100
- **Failing Audits:**
  - **Background and foreground colors do not have a sufficient contrast ratio.** (`color-contrast`)
    - Selector: `div.px-4 > div.flex > a.flex > span.__className_5b14e4`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 3.88 (foreground color: #0284c7, background color: #f8f9fa, font size: 16.2pt (21.6px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `section.relative > div.mx-auto > div.lg:col-span-7 > span.inline-flex`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.2 (foreground color: #0284c7, background color: #5dcafd, font size: 9.0pt (12px), font weight: bold). Expected contrast ratio of 4.5:1
    - Selector: `div.flex > div.pt-4 > div.text-center > span.inline-flex`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.2 (foreground color: #0284c7, background color: #5dcafd, font size: 9.0pt (12px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `div.p-6 > div > div.flex > span.flex`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.63 (foreground color: #90a1b9, background color: #ffffff, font size: 7.5pt (10px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `div.p-6 > div > div.flex > span.flex`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.63 (foreground color: #90a1b9, background color: #ffffff, font size: 7.5pt (10px), font weight: normal). Expected contrast ratio of 4.5:1

### About (`/about`)

- **Mobile Score:** 96/100
- **Desktop Score:** 96/100
- **Failing Audits:**
  - **Background and foreground colors do not have a sufficient contrast ratio.** (`color-contrast`)
    - Selector: `div.px-4 > div.flex > a.flex > span.__className_5b14e4`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 3.88 (foreground color: #0284c7, background color: #f8f9fa, font size: 16.2pt (21.6px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `div.max-w-container-max > div.max-w-4xl > div.flex > span.font-label-mono`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.51 (foreground color: #0ea5e9, background color: #f3f4f5, font size: 12.0pt (16px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `div.max-w-4xl > div.grid > div.bg-surface > h3.text-lg`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 3.88 (foreground color: #0284c7, background color: #f8f9fa, font size: 13.5pt (18px), font weight: bold). Expected contrast ratio of 4.5:1
    - Selector: `div.grid > div.bg-surface > p.text-sm > a.text-secondary`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.62 (foreground color: #0ea5e9, background color: #f8f9fa, font size: 10.5pt (14px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `div.grid > div.bg-surface > p.text-sm > a.text-secondary`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.62 (foreground color: #0ea5e9, background color: #f8f9fa, font size: 10.5pt (14px), font weight: normal). Expected contrast ratio of 4.5:1

### Services Hub (`/services`)

- **Mobile Score:** 96/100
- **Desktop Score:** 96/100
- **Failing Audits:**
  - **Background and foreground colors do not have a sufficient contrast ratio.** (`color-contrast`)
    - Selector: `div.px-4 > div.flex > a.flex > span.__className_5b14e4`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 3.88 (foreground color: #0284c7, background color: #f8f9fa, font size: 16.2pt (21.6px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `div.max-w-container-max > div.max-w-4xl > div.flex > span.font-label-mono`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.51 (foreground color: #0ea5e9, background color: #f3f4f5, font size: 12.0pt (16px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `div.max-w-4xl > div.grid > div.bg-surface > h3.text-base`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 3.88 (foreground color: #0284c7, background color: #f8f9fa, font size: 12.0pt (16px), font weight: bold). Expected contrast ratio of 4.5:1
    - Selector: `div.grid > div.bg-surface > p.text-sm > a.text-secondary`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.62 (foreground color: #0ea5e9, background color: #f8f9fa, font size: 10.5pt (14px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `div.max-w-4xl > div.grid > div.bg-surface > h3.text-base`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 3.88 (foreground color: #0284c7, background color: #f8f9fa, font size: 12.0pt (16px), font weight: bold). Expected contrast ratio of 4.5:1

### Web Development Service (`/services/web-development`)

- **Mobile Score:** 96/100
- **Desktop Score:** 97/100
- **Failing Audits:**
  - **Background and foreground colors do not have a sufficient contrast ratio.** (`color-contrast`)
    - Selector: `div.px-4 > div.flex > a.flex > span.__className_5b14e4`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 3.88 (foreground color: #0284c7, background color: #f8f9fa, font size: 16.2pt (21.6px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `div.mx-auto > div.grid > div.lg:col-span-8 > span.inline-flex`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.2 (foreground color: #0284c7, background color: #5dcafd, font size: 9.0pt (12px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `button.w-full > div.flex > div > span.text-[9px]`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.63 (foreground color: #90a1b9, background color: #ffffff, font size: 6.8pt (9px), font weight: bold). Expected contrast ratio of 4.5:1
    - Selector: `div.rounded-2xl > button.w-full > div.flex > span.text-[9px]`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.2 (foreground color: #0284c7, background color: #5dcafd, font size: 6.8pt (9px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `div.rounded-2xl > div#step-accordion-content-0 > div.p-5 > p.text-[10px]`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.58 (foreground color: #90a1b9, background color: #fcfdfe, font size: 7.5pt (10px), font weight: bold). Expected contrast ratio of 4.5:1

### Mobile App Development Service (`/services/mobile-app-development`)

- **Mobile Score:** 96/100
- **Desktop Score:** 97/100
- **Failing Audits:**
  - **Background and foreground colors do not have a sufficient contrast ratio.** (`color-contrast`)
    - Selector: `div.px-4 > div.flex > a.flex > span.__className_5b14e4`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 3.88 (foreground color: #0284c7, background color: #f8f9fa, font size: 16.2pt (21.6px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `div.mx-auto > div.grid > div.lg:col-span-8 > span.inline-flex`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.2 (foreground color: #0284c7, background color: #5dcafd, font size: 9.0pt (12px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `button.w-full > div.flex > div > span.text-[9px]`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.63 (foreground color: #90a1b9, background color: #ffffff, font size: 6.8pt (9px), font weight: bold). Expected contrast ratio of 4.5:1
    - Selector: `div.rounded-2xl > button.w-full > div.flex > span.text-[9px]`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.2 (foreground color: #0284c7, background color: #5dcafd, font size: 6.8pt (9px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `div.rounded-2xl > div#step-accordion-content-0 > div.p-5 > p.text-[10px]`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.58 (foreground color: #90a1b9, background color: #fcfdfe, font size: 7.5pt (10px), font weight: bold). Expected contrast ratio of 4.5:1

### UI/UX Design Service (`/services/ui-ux-design`)

- **Mobile Score:** 96/100
- **Desktop Score:** 97/100
- **Failing Audits:**
  - **Background and foreground colors do not have a sufficient contrast ratio.** (`color-contrast`)
    - Selector: `div.px-4 > div.flex > a.flex > span.__className_5b14e4`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 3.88 (foreground color: #0284c7, background color: #f8f9fa, font size: 16.2pt (21.6px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `div.mx-auto > div.grid > div.lg:col-span-8 > span.inline-flex`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.2 (foreground color: #0284c7, background color: #5dcafd, font size: 9.0pt (12px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `button.w-full > div.flex > div > span.text-[9px]`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.63 (foreground color: #90a1b9, background color: #ffffff, font size: 6.8pt (9px), font weight: bold). Expected contrast ratio of 4.5:1
    - Selector: `div.rounded-2xl > button.w-full > div.flex > span.text-[9px]`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.2 (foreground color: #0284c7, background color: #5dcafd, font size: 6.8pt (9px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `div.rounded-2xl > div#step-accordion-content-0 > div.p-5 > p.text-[10px]`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.58 (foreground color: #90a1b9, background color: #fcfdfe, font size: 7.5pt (10px), font weight: bold). Expected contrast ratio of 4.5:1

### Digital Marketing Service (`/services/digital-marketing`)

- **Mobile Score:** 96/100
- **Desktop Score:** 97/100
- **Failing Audits:**
  - **Background and foreground colors do not have a sufficient contrast ratio.** (`color-contrast`)
    - Selector: `div.px-4 > div.flex > a.flex > span.__className_5b14e4`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 3.88 (foreground color: #0284c7, background color: #f8f9fa, font size: 16.2pt (21.6px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `div.mx-auto > div.grid > div.lg:col-span-8 > span.inline-flex`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.2 (foreground color: #0284c7, background color: #5dcafd, font size: 9.0pt (12px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `button.w-full > div.flex > div > span.text-[9px]`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.63 (foreground color: #90a1b9, background color: #ffffff, font size: 6.8pt (9px), font weight: bold). Expected contrast ratio of 4.5:1
    - Selector: `div.rounded-2xl > button.w-full > div.flex > span.text-[9px]`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.2 (foreground color: #0284c7, background color: #5dcafd, font size: 6.8pt (9px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `div.rounded-2xl > div#step-accordion-content-0 > div.p-5 > p.text-[10px]`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.58 (foreground color: #90a1b9, background color: #fcfdfe, font size: 7.5pt (10px), font weight: bold). Expected contrast ratio of 4.5:1

### Portfolio Hub (`/portfolio`)

- **Mobile Score:** 96/100
- **Desktop Score:** 96/100
- **Failing Audits:**
  - **Background and foreground colors do not have a sufficient contrast ratio.** (`color-contrast`)
    - Selector: `div.px-4 > div.flex > a.flex > span.__className_5b14e4`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 3.88 (foreground color: #0284c7, background color: #f8f9fa, font size: 16.2pt (21.6px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `div.max-w-[1400px] > div.flex > button.relative > span.relative`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.62 (foreground color: #0ea5e9, background color: #f7f9fa, font size: 8.3pt (11px), font weight: bold). Expected contrast ratio of 4.5:1
    - Selector: `a.block > div.flex > div.flex > span.font-label-mono`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.77 (foreground color: #0ea5e9, background color: #ffffff, font size: 7.5pt (10px), font weight: bold). Expected contrast ratio of 4.5:1
    - Selector: `div.flex > div.mt-auto > div.flex > span`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.77 (foreground color: #0ea5e9, background color: #ffffff, font size: 7.5pt (10px), font weight: bold). Expected contrast ratio of 4.5:1
    - Selector: `a.block > div.flex > div.flex > span.font-label-mono`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.77 (foreground color: #0ea5e9, background color: #ffffff, font size: 7.5pt (10px), font weight: bold). Expected contrast ratio of 4.5:1

### Portfolio: Revopz Website (`/portfolio/revopz-website`)

- **Mobile Score:** 96/100
- **Desktop Score:** 96/100
- **Failing Audits:**
  - **Background and foreground colors do not have a sufficient contrast ratio.** (`color-contrast`)
    - Selector: `div.px-4 > div.flex > a.flex > span.__className_5b14e4`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 3.88 (foreground color: #0284c7, background color: #f8f9fa, font size: 16.2pt (21.6px), font weight: normal). Expected contrast ratio of 4.5:1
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

### Portfolio: Revopz Management (`/portfolio/revopz-internal-management-system`)

- **Mobile Score:** 96/100
- **Desktop Score:** 96/100
- **Failing Audits:**
  - **Background and foreground colors do not have a sufficient contrast ratio.** (`color-contrast`)
    - Selector: `div.px-4 > div.flex > a.flex > span.__className_5b14e4`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 3.88 (foreground color: #0284c7, background color: #f8f9fa, font size: 16.2pt (21.6px), font weight: normal). Expected contrast ratio of 4.5:1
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

### Blog Hub (`/blog`)

- **Mobile Score:** 96/100
- **Desktop Score:** 96/100
- **Failing Audits:**
  - **Background and foreground colors do not have a sufficient contrast ratio.** (`color-contrast`)
    - Selector: `div.px-4 > div.flex > a.flex > span.__className_5b14e4`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 3.88 (foreground color: #0284c7, background color: #f8f9fa, font size: 16.2pt (21.6px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `nav.flex > ol.flex > li.inline-flex > a.transition-colors`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 4.32 (foreground color: #62748e, background color: #f3f4f5, font size: 9.0pt (12px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `main.flex-1 > section.bg-surface-container-low > div.max-w-container-max > span.inline-flex`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.2 (foreground color: #0284c7, background color: #5dcafd, font size: 7.5pt (10px), font weight: bold). Expected contrast ratio of 4.5:1
    - Selector: `main.flex-1 > section.bg-surface-container-low > div.max-w-container-max > p.font-body-lg`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 4.32 (foreground color: #62748e, background color: #f3f4f5, font size: 13.5pt (18px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `div.group > div.lg:col-span-5 > div > span.inline-flex`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.2 (foreground color: #0284c7, background color: #5dcafd, font size: 7.5pt (10px), font weight: bold). Expected contrast ratio of 4.5:1

### Blog Post: Why We Built Hexakode (`/blog/why-we-built-hexakode`)

- **Mobile Score:** 96/100
- **Desktop Score:** 96/100
- **Failing Audits:**
  - **Background and foreground colors do not have a sufficient contrast ratio.** (`color-contrast`)
    - Selector: `div.px-4 > div.flex > a.flex > span.__className_5b14e4`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 3.88 (foreground color: #0284c7, background color: #f8f9fa, font size: 16.2pt (21.6px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `nav.flex > ol.flex > li.inline-flex > a.transition-colors`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 4.32 (foreground color: #62748e, background color: #f3f4f5, font size: 9.0pt (12px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `nav.flex > ol.flex > li.inline-flex > a.transition-colors`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 4.32 (foreground color: #62748e, background color: #f3f4f5, font size: 9.0pt (12px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `div.flex > div.flex > span.flex > span`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.38 (foreground color: #90a1b9, background color: #f3f4f5, font size: 9.0pt (12px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `div.max-w-container-max > div.flex > div.flex > span.flex`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.38 (foreground color: #90a1b9, background color: #f3f4f5, font size: 9.0pt (12px), font weight: normal). Expected contrast ratio of 4.5:1

### Author Profile: Navaneeth P P (`/blog/authors/navaneeth-pp`)

- **Mobile Score:** 96/100
- **Desktop Score:** 96/100
- **Failing Audits:**
  - **Background and foreground colors do not have a sufficient contrast ratio.** (`color-contrast`)
    - Selector: `div.px-4 > div.flex > a.flex > span.__className_5b14e4`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 3.88 (foreground color: #0284c7, background color: #f8f9fa, font size: 16.2pt (21.6px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `nav.flex > ol.flex > li.inline-flex > a.transition-colors`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 4.32 (foreground color: #62748e, background color: #f3f4f5, font size: 9.0pt (12px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `nav.flex > ol.flex > li.inline-flex > a.transition-colors`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 4.32 (foreground color: #62748e, background color: #f3f4f5, font size: 9.0pt (12px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `section.bg-surface-container-low > div.max-w-container-max > div.space-y-4 > span.font-label-mono`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.26 (foreground color: #0ea5e9, background color: #d5ecf7, font size: 9.0pt (12px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `section.bg-surface-container-low > div.max-w-container-max > div.mt-8 > h2.text-xs`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.38 (foreground color: #90a1b9, background color: #f3f4f5, font size: 9.0pt (12px), font weight: bold). Expected contrast ratio of 4.5:1
  - **Elements with visible text labels do not have matching accessible names.** (`label-content-name-mismatch`)
    - Selector: `div.max-w-container-max > div.space-y-4 > div.pt-2 > a.inline-flex`
      - Explanation: Fix any of the following:
  Text inside the element is not included in the accessible name

### Contact Page (`/contact`)

- **Mobile Score:** 97/100
- **Desktop Score:** 97/100
- **Failing Audits:**
  - **Background and foreground colors do not have a sufficient contrast ratio.** (`color-contrast`)
    - Selector: `div.px-4 > div.flex > a.flex > span.__className_5b14e4`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 3.88 (foreground color: #0284c7, background color: #f8f9fa, font size: 16.2pt (21.6px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `nav.flex > ol.flex > li.inline-flex > a.transition-colors`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 4.39 (foreground color: #62748e, background color: #f0f7fa, font size: 9.0pt (12px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `main.flex-1 > section.relative > div.max-w-container-max > span.font-label-mono`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.55 (foreground color: #0ea5e9, background color: #f0f7fa, font size: 9.0pt (12px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `div.space-y-2 > div.relative > button#project_type-trigger > span.truncate`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.24 (foreground color: #acadb1, background color: #ffffff, font size: 12.0pt (16px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `div.space-y-2 > div.relative > button#budget-trigger > span.truncate`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.24 (foreground color: #acadb1, background color: #ffffff, font size: 12.0pt (16px), font weight: normal). Expected contrast ratio of 4.5:1

### Careers Page (`/careers`)

- **Mobile Score:** 96/100
- **Desktop Score:** 96/100
- **Failing Audits:**
  - **Background and foreground colors do not have a sufficient contrast ratio.** (`color-contrast`)
    - Selector: `div.relative > div.max-w-2xl > div.flex > a.group`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.77 (foreground color: #ffffff, background color: #0ea5e9, font size: 12.0pt (16px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `div.max-w-container-max > div.max-w-3xl > div.flex > button.w-full`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.77 (foreground color: #ffffff, background color: #0ea5e9, font size: 12.0pt (16px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `footer.bg-primary-container > div.block > div.flex > p.text-on-primary-container/70`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.97 (foreground color: #586477, background color: #0f172a, font size: 10.5pt (14px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `div.flex > ul.flex > li > a.text-on-primary-container/70`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.97 (foreground color: #586477, background color: #0f172a, font size: 10.5pt (14px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `div.flex > ul.flex > li > a.text-on-primary-container/70`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.97 (foreground color: #586477, background color: #0f172a, font size: 10.5pt (14px), font weight: normal). Expected contrast ratio of 4.5:1

### Privacy Policy (`/privacy-policy`)

- **Mobile Score:** 96/100
- **Desktop Score:** 96/100
- **Failing Audits:**
  - **Background and foreground colors do not have a sufficient contrast ratio.** (`color-contrast`)
    - Selector: `div.px-4 > div.flex > a.flex > span.__className_5b14e4`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 3.73 (foreground color: #0284c7, background color: #f1f5f7, font size: 16.2pt (21.6px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `article.flex-1 > div.mt-16 > div.font-body-sm > a.text-secondary`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.77 (foreground color: #0ea5e9, background color: #ffffff, font size: 10.5pt (14px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `footer.bg-primary-container > div.block > div.flex > p.text-on-primary-container/70`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.97 (foreground color: #586477, background color: #0f172a, font size: 10.5pt (14px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `div.flex > ul.flex > li > a.text-on-primary-container/70`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.97 (foreground color: #586477, background color: #0f172a, font size: 10.5pt (14px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `div.flex > ul.flex > li > a.text-on-primary-container/70`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.97 (foreground color: #586477, background color: #0f172a, font size: 10.5pt (14px), font weight: normal). Expected contrast ratio of 4.5:1

### Terms of Service (`/terms-of-service`)

- **Mobile Score:** 96/100
- **Desktop Score:** 96/100
- **Failing Audits:**
  - **Background and foreground colors do not have a sufficient contrast ratio.** (`color-contrast`)
    - Selector: `div.px-4 > div.flex > a.flex > span.__className_5b14e4`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 3.73 (foreground color: #0284c7, background color: #f1f5f7, font size: 16.2pt (21.6px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `article.flex-1 > div.mt-16 > div.font-body-sm > a.text-secondary`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.77 (foreground color: #0ea5e9, background color: #ffffff, font size: 10.5pt (14px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `article.flex-1 > div.mt-16 > div.font-body-sm > a.text-secondary`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.77 (foreground color: #0ea5e9, background color: #ffffff, font size: 10.5pt (14px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `footer.bg-primary-container > div.block > div.flex > p.text-on-primary-container/70`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.97 (foreground color: #586477, background color: #0f172a, font size: 10.5pt (14px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `div.flex > ul.flex > li > a.text-on-primary-container/70`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.97 (foreground color: #586477, background color: #0f172a, font size: 10.5pt (14px), font weight: normal). Expected contrast ratio of 4.5:1

### Cookie Policy (`/cookie-policy`)

- **Mobile Score:** 96/100
- **Desktop Score:** 96/100
- **Failing Audits:**
  - **Background and foreground colors do not have a sufficient contrast ratio.** (`color-contrast`)
    - Selector: `div.px-4 > div.flex > a.flex > span.__className_5b14e4`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 3.73 (foreground color: #0284c7, background color: #f1f5f7, font size: 16.2pt (21.6px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `article.flex-1 > div.mt-16 > div.font-body-sm > a.text-secondary`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.77 (foreground color: #0ea5e9, background color: #ffffff, font size: 10.5pt (14px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `article.flex-1 > div.mt-16 > div.font-body-sm > a.text-secondary`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.77 (foreground color: #0ea5e9, background color: #ffffff, font size: 10.5pt (14px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `article.flex-1 > div.mt-16 > div.font-body-sm > a.text-secondary`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.77 (foreground color: #0ea5e9, background color: #ffffff, font size: 10.5pt (14px), font weight: normal). Expected contrast ratio of 4.5:1
    - Selector: `footer.bg-primary-container > div.block > div.flex > p.text-on-primary-container/70`
      - Explanation: Fix any of the following:
  Element has insufficient color contrast of 2.97 (foreground color: #586477, background color: #0f172a, font size: 10.5pt (14px), font weight: normal). Expected contrast ratio of 4.5:1

### Custom 404 Page (`/non-existent-page-404-test`)

- **Mobile Score:** 0/100
- **Desktop Score:** 0/100
- **Failing Audits:**
  - **Command failed: export PATH="/home/navaneeth/.nvm/versions/node/v24.14.0/bin:$PATH" && npx lighthouse "http://localhost:3000/non-existent-page-404-test" --only-categories=accessibility --output=json --chrome-flags="--headless=new --no-sandbox --disable-gpu" --quiet > "/tmp/lh-1792313335143-6lzhsby4vh9.json" 2>/dev/null** (`audit-failed`)

