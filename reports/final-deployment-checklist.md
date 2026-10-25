# HexaKode — Final Pre-Deployment Approval Checklist

This checklist provides a prioritized, actionable roadmap for engineering leads and stakeholders before approving production deployment of the HexaKode web platform (`https://hexakode.in`).

---

## 1. Actionable Pre-Deployment Checklist

### 🔴 Phase A: Critical Security Blockers

- [x] **A1. Next.js Security Upgrades (HK-SEC-003)**
  - **Severity:** Critical (9.8 CVSS)
  - **Status:** **Fixed and verified**
  - **Affected Files:** `package.json`, `package-lock.json`
  - **Remediation:** Upgraded `next` and `@next/third-parties` from `16.2.9` to `16.4.2`. Resolves all known runtime advisories including `GHSA-p293-qw3h-jr36` (Windows RCE), `GHSA-2xp9-vwfh-vxw4` (AVIF Image RCE), `GHSA-6gpp-xcg3-4w24` (Turbopack middleware bypass), `GHSA-vcvr-r3jv-pc5j` (ImageResponse RCE), `GHSA-4jqv-mc3x-m676`, and `GHSA-cjq9-62q9-8jv4`.
  - **Verification:** `npm audit` shows 0 next vulnerabilities; `tsc --noEmit`, `npm run lint`, and `npm run build` (51/51 pages) all pass with Exit Code 0.

- [ ] **A2. Execute Database Role Schema Migration on Production Database (HK-SEC-001)**
  - **Severity:** Critical
  - **Status:** **Fixed locally; Prepared for Execution during deployment**
  - **Affected Files:** `prisma/schema.prisma`, `prisma/migrations/20261019163000_add_user_roles/migration.sql`, `prisma/migrations/20261019163000_add_user_roles/rollback.sql`
  - **Prepared Artifacts:**
    - Migration SQL: `prisma/migrations/20261019163000_add_user_roles/migration.sql` creates `Role` enum (`ADMIN`, `USER`), adds `role Role @default(USER)` column non-destructively, and creates index `users_role_idx`.
    - Rollback SQL: `prisma/migrations/20261019163000_add_user_roles/rollback.sql` safely drops column and enum.
  - **Deployment Execution Action:** Run `migration.sql` against the production Supabase PostgreSQL instance and execute:
    `UPDATE "users" SET "role" = 'ADMIN' WHERE LOWER("email") = LOWER('YOUR_ADMIN_EMAIL');`
  - **Verification:** 10/10 automated RBAC unit tests pass; schema validated with `npx prisma validate`. Confirm in production that non-admin accounts receive HTTP 403 / redirect when attempting administrative operations.

---

### 🟠 Phase B: High-Priority Hardening (Remediated & Verified)

- [x] **B1. Image Optimization SSRF Hardening (HK-SEC-006)**
  - **Severity:** High
  - **Status:** **Fixed and verified**
  - **Affected Files:** `next.config.ts`
  - **Action:** Removed `dangerouslyAllowLocalIP: true` and wildcard `{ hostname: "**" }` in `next.config.ts`.
  - **Verification:** Remote image loading strictly limited to approved domains (Unsplash, Supabase, Google, LinkedIn, GitHub).

- [x] **B2. Stored XSS Protection in Blog Articles (HK-SEC-005)**
  - **Severity:** High
  - **Status:** **Fixed and verified**
  - **Affected Files:** `src/components/blog/HTMLRenderer.tsx`
  - **Action:** Wrapped rendered HTML with `DOMPurify.sanitize()` with SSR fallback.
  - **Verification:** Blog formatting and heading anchors verified; scripts and dangerous event handlers stripped.

- [x] **B3. Upload Endpoint Path Traversal Protection (HK-SEC-007)**
  - **Severity:** High
  - **Status:** **Fixed and verified**
  - **Affected Files:** `src/app/api/blog/media/upload/route.ts`, `src/app/api/portfolio/upload/route.ts`
  - **Action:** Sanitized `folder` and `slug` inputs with regex `replace(/[^a-zA-Z0-9_-]/g, '')`.
  - **Verification:** Traversal sequences (`../../`) stripped before storage client operations.

- [x] **B4. Close Edge Middleware Development Bypass (HK-SEC-004)**
  - **Severity:** High
  - **Status:** **Fixed and verified**
  - **Affected Files:** `src/middleware.ts`
  - **Action:** Removed `process.env.NODE_ENV !== 'development'` exception.
  - **Verification:** Authentication on `/admin/*` and `/studio/*` is enforced across all environments.

---

### 🟡 Phase C: Production Infrastructure & Environment Setup

- [ ] **C1. Environment Variables in Vercel Production Settings**
  - **Severity:** Critical
  - **Status:** Open (Requires manual dashboard verification)
  - **Variables to Confirm:**
    - `DATABASE_URL` (Direct/pooled PostgreSQL connection string)
    - `SUPABASE_SERVICE_ROLE_KEY` (Keep secret; do NOT prefix with `NEXT_PUBLIC_`)
    - `NEXT_PUBLIC_SUPABASE_URL`
    - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
    - `ADMIN_EMAILS` (Comma-separated list of approved admin email addresses)
    - `NEXT_PUBLIC_CLARITY_ID` (Optional Microsoft Clarity analytics)
  - **Action:** Ensure all variables are configured for Production and Preview environments.

- [ ] **C2. Verification of Domain & SSL**
  - **Severity:** High
  - **Status:** Fixed and verified
  - **Items:**
    - Canonical domain: `https://hexakode.in`
    - 301 redirect from `www.hexakode.in` to `hexakode.in` active in middleware
    - `next-sitemap` runs automatically post-build producing `https://hexakode.in/sitemap.xml`

---

### 🟢 Phase D: Content & Portfolio Verification

- [ ] **D1. Company-Wide Project Count Consistency**
  - **Severity:** Medium
  - **Status:** **Fixed and verified**
  - **Metric:** `4+ Completed Projects` active in `src/constants/stats.ts`
  - **Verified Consumers:**
    - `/` (Why Choose HexaKode)
    - `/about` (Why Clients Partner With Us)
    - `/careers` (Careers Hero Statistics)

- [ ] **D2. Case Studies & Testimonials Integrity**
  - **Severity:** Low
  - **Status:** **Verified**
  - **Details:** 2 verified published case studies in database (`revopz-internal-management-system`, `revopz-website`). Unrelated metrics (`3+` Industries Served, `10+` Technologies, `100%` Satisfaction) kept distinct and preserved.

---

### 🔵 Phase E: Post-Deployment Verification (Smoke Testing)

- [ ] **E1. Contact Form End-to-End Submission**
  - **Action:** Submit a test enquiry with a unique test email; verify record appears in admin dashboard (`/admin/enquiries`) and audit log is recorded.
- [ ] **E2. Demo Booking Modal**
  - **Action:** Open booking modal on homepage and test submission.
- [ ] **E3. Admin Authentication Login Flow**
  - **Action:** Log in with verified administrative account; confirm session persistence and dashboard metric display.
- [ ] **E4. 404 Error Handling**
  - **Action:** Visit an invalid URL (`https://hexakode.in/test-404`); verify custom branded 404 page returns HTTP 404.

---

## 2. Summary Status Tracking Table

| Finding / Item                              | Category | Severity |                   Current Status                   | Blocker for Deploy? |
| :------------------------------------------ | :------- | :------: | :------------------------------------------------: | :-----------------: |
| Next.js Dependency CVEs (HK-SEC-003)        | Security | Critical |               **Fixed and Verified**               |         NO          |
| Database Role Column Migration (HK-SEC-001) | Security | Critical | **Prepared (Pending Staging/Production Execution)** |       **YES**       |
| Storage Deletion Allowlist (HK-SEC-002)     | Security | Critical |               **Fixed and Verified**               |         NO          |
| Middleware Dev Bypass (HK-SEC-004)          | Security |   High   |               **Fixed and Verified**               |         NO          |
| Stored XSS in Blog Renderer (HK-SEC-005)    | Security |   High   |               **Fixed and Verified**               |         NO          |
| Image SSRF / Local IP (HK-SEC-006)          | Security |   High   |               **Fixed and Verified**               |         NO          |
| Upload Path Traversal (HK-SEC-007)          | Security |   High   |               **Fixed and Verified**               |         NO          |
| 4+ Completed Projects Consistency           | Content  |  Medium  |               **Fixed and Verified**               |         NO          |
| 100/100 Lighthouse Accessibility            | Quality  |  Medium  |               **Fixed and Verified**               |         NO          |
| Canonical HTTPS & Sitemap Validation        | SEO      |  Medium  |               **Fixed and Verified**               |         NO          |
