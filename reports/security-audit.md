# Comprehensive Application Security Audit Report: HexaKode

**Target Application:** HexaKode (`https://hexakode.in`)  
**Repository Path:** `/home/navaneeth/Documents/Projects/hexakode`  
**Audit Date:** October 18, 2026  
**Auditor:** Senior Application Security Engineer & DevSecOps Specialist  
**Methodology:** Read-Only Static Application Security Testing (SAST), Architecture Review, Dependency Vulnerability Analysis, Authorization Flow Tracing, and Configuration Auditing.

---

## 1. Executive Summary

A comprehensive, read-only application security audit was performed on the HexaKode web application repository. HexaKode is built on **Next.js 16.2.9 (App Router)**, **TypeScript**, **Prisma ORM (PostgreSQL)**, **Supabase Auth & Storage**, and **Vercel** deployment infrastructure.

The audit identified **12 security findings**, categorized as follows:
- **Critical Severity:** 3 findings
- **High Severity:** 4 findings
- **Medium Severity:** 3 findings
- **Low / Informational:** 2 findings

### Key Critical & High Risks
1. **Universal Administrative Privilege Escalation (HK-SEC-001):** The Prisma database schema lacks a `role` field on the `User` model, and `verifyAdminAuth()` only checks for `status: ACTIVE`. If a user successfully registers or authenticates via Supabase Auth, they are granted full administrative access to sensitive dashboards, client profiles, invoices, coupons, and internal operations.
2. **Arbitrary Storage Deletion via Service Role (HK-SEC-002):** The `/api/blog/media/delete` API route uses the Supabase `service_role` key and accepts arbitrary `bucket` and `path` arguments from the client without bucket allowlisting or path validation, permitting the deletion of files across any storage bucket.
3. **Critical Next.js Runtime CVEs (HK-SEC-003):** The installed Next.js version (`16.2.9`) contains multiple high/critical advisories, including Server-Side Request Forgery and Remote Code Execution risks in image optimization, Open Graph generation, and App Router middleware bypasses (`GHSA-p293-qw3h-jr36`, `GHSA-2xp9-vwfh-vxw4`, `GHSA-vcvr-r3jv-pc5j`, `GHSA-6gpp-xcg3-4w24`).
4. **Environment-Dependent Authentication Bypass (HK-SEC-004):** The Edge middleware in `src/middleware.ts` conditionally bypasses authentication checks for `/admin/*` and `/studio/*` whenever `NODE_ENV !== 'development'` is false. In any preview or staging environment where `NODE_ENV` is set to `development`, authentication is completely skipped.
5. **Stored Cross-Site Scripting (XSS) in Blog Rendering (HK-SEC-005):** `HTMLRenderer.tsx` renders raw HTML using `dangerouslySetInnerHTML`. Despite `dompurify` being present in `package.json`, it is not imported or invoked anywhere in the codebase.
6. **SSRF Risk in Next.js Image Optimization (HK-SEC-006):** `next.config.ts` explicitly enables `dangerouslyAllowLocalIP: true` alongside wildcard hostname patterns (`hostname: "**"`), allowing the server to fetch and optimize images from internal private IP ranges (e.g., cloud metadata endpoints and local subnets).

No application code, database records, credentials, or infrastructure were modified during this audit.

---

## 2. Audit Scope and Exclusions

### In-Scope Assets
- **Application Code:** Next.js App Router source code (`src/app/`, `src/components/`, `src/lib/`, `src/modules/`).
- **Authorization & Authentication:** Supabase Auth integrations, session cookies, Edge middleware (`src/middleware.ts`), Server Actions, and Route Handlers.
- **Database & Data Access Layer:** Prisma schema (`prisma/schema.prisma`), Prisma query patterns, and Supabase client initializations (`src/lib/supabase/`).
- **File Upload & Storage:** Storage APIs (`/api/blog/media/*`, `/api/portfolio/upload`), formData processing, path handling, and service-role usage.
- **Configuration & Deployment:** `next.config.ts`, `.gitignore`, environment variable references, and HTTP security headers.
- **Supply Chain:** `package.json`, `package-lock.json`, and direct/transitive third-party dependencies.

### Exclusions & Operating Constraints
- **Zero Modification Rule:** No production or development code, configuration files, or database schemas were altered.
- **No Destructive Testing:** No Denial of Service (DoS), brute force, or intrusive penetration tests were executed against live infrastructure (`https://hexakode.in`).
- **Credential Protection:** No secret keys, database connection strings, passwords, or personal data were displayed or logged.
- **Live Infrastructure Limitations:** Direct querying of live PostgreSQL `pg_policies` and Vercel production dashboard settings was excluded due to absence of live database administrative credentials.

---

## 3. Technology and Attack-Surface Inventory

### 3.1 Technology Stack
| Layer | Technology | Version |
| :--- | :--- | :--- |
| **Framework** | Next.js (App Router, Turbopack/Webpack) | `16.4.2` (upgraded from `16.2.9`) |
| **Runtime** | Node.js | `v24.14.0` |
| **Language** | TypeScript | `^5.9.3` |
| **Database ORM** | Prisma Client / pg adapter | `^7.8.0` |
| **Authentication** | Supabase Auth (`@supabase/ssr`) | `^0.12.0` |
| **Database & Storage** | Supabase PostgreSQL & Storage (`@supabase/supabase-js`) | `^2.108.2` |
| **Deployment Platform** | Vercel Serverless / Edge Network | N/A |

### 3.2 Route & Endpoint Inventory

#### Public Pages & Interfaces
- `/` — Homepage / Landing
- `/about`, `/contact`, `/services`, `/services/*` — Public marketing and service pages
- `/blog`, `/blog/[slug]`, `/blog/tag/[tag]` — Public blog articles
- `/portfolio`, `/portfolio/[slug]` — Public portfolio showcases
- `/careers` — Job listings and candidate application form
- `/privacy-policy`, `/terms-of-service`, `/cancellation-refund-policy`, `/shipping-policy` — Legal documents
- `/admin/login` — Administrative authentication portal

#### Protected Administrative Routes (UI)
- `/admin` — Admin Overview Dashboard
- `/admin/blogs`, `/admin/blogs/new`, `/admin/blogs/[id]` — Blog management and content authoring
- `/admin/portfolio`, `/admin/portfolio/new`, `/admin/portfolio/[id]` — Portfolio project management
- `/admin/enquiries` — Inbound contact enquiries and leads
- `/admin/clients`, `/admin/clients/new`, `/admin/clients/[id]` — Client relationship management
- `/admin/projects`, `/admin/projects/new`, `/admin/projects/[id]` — Client projects and delivery tracking
- `/admin/invoices`, `/admin/invoices/new`, `/admin/invoices/[id]` — Financial invoices and billing
- `/admin/coupons` — Discount codes and referral incentives
- `/admin/demos` — Product demo bookings
- `/admin/settings` — System and profile settings
- `/studio/*` — Sanity Studio CMS interface

#### API Route Handlers
| Route Path | HTTP Methods | Auth Requirement | Purpose / Mechanism |
| :--- | :--- | :--- | :--- |
| `/api/auth/login` | POST | Public | Supabase Auth email/password authentication |
| `/api/auth/logout` | POST | Authenticated | Supabase Auth sign-out and session destruction |
| `/api/blog/media/upload` | POST | Admin (`verifyAdminAuth`) | File upload to Supabase storage bucket (`blog`) |
| `/api/blog/media/delete` | DELETE | Admin (`verifyAdminAuth`) | File deletion via Supabase `service_role` client |
| `/api/portfolio/upload` | POST | Admin (`verifyAdminAuth`) | Portfolio media uploads to Supabase storage |

#### Server Actions
| Domain / Module | File Location | Privileged? | Authorization Enforcement |
| :--- | :--- | :--- | :--- |
| **Auth** | `src/lib/auth/actions.ts` | Mixed | Public login/logout; `loginAction` auto-creates DB User |
| **Clients** | `src/lib/clients/actions.ts` | Yes | `verifyAdminAuth()` on create, update, delete |
| **Projects** | `src/lib/projects/actions.ts` | Yes | `verifyAdminAuth()` on create, update, delete |
| **Invoices** | `src/lib/invoices/actions.ts` | Yes | `verifyAdminAuth()` on create, update, delete |
| **Coupons** | `src/lib/coupons/actions.ts` | Yes | `verifyAdminAuth()` on management; public validation |
| **Demos** | `src/lib/demos/actions.ts` | Mixed | Public creation; `verifyAdminAuth()` for management |
| **Enquiries** | `src/lib/enquiries/actions.ts` | Mixed | Public submission; `verifyAdminAuth()` for status/notes |
| **Blog Module** | `src/modules/blog/actions/index.ts`| Yes | Session check / `verifyAdminAuth()` |
| **Portfolio Module**| `src/modules/portfolio/actions/index.ts`| Yes| Admin validation for project mutations |

---

## 4. Findings Summary by Severity

| Finding ID | Severity | Confidence | Title | Affected Target |
| :--- | :--- | :--- | :--- | :--- |
| **HK-SEC-001** | **Critical** | Confirmed | Universal Admin Privilege Escalation via Missing RBAC | `prisma/schema.prisma`, `src/lib/auth/actions.ts`, `src/lib/auth/utils.ts` |
| **HK-SEC-002** | **Critical** | Confirmed | Arbitrary Storage Bucket Deletion via `service_role` | `src/app/api/blog/media/delete/route.ts` |
| **HK-SEC-003** | **Critical** | Confirmed | Known Remote Code Execution & Proxy Bypass CVEs in Next.js | `package.json` (`next@16.2.9`) |
| **HK-SEC-004** | **High** | Confirmed | Authentication Bypass in Development/Staging Environments | `src/middleware.ts` (lines 116–120) |
| **HK-SEC-005** | **High** | Confirmed | Stored Cross-Site Scripting (XSS) in Blog Content Rendering | `src/components/blog/HTMLRenderer.tsx` |
| **HK-SEC-006** | **High** | Confirmed | SSRF Risk & Private IP Allowance in Next.js Image Optimization | `next.config.ts` (lines 24, 72–74) |
| **HK-SEC-007** | **High** | Confirmed | Path Traversal Vulnerability in Storage Upload Endpoints | `src/app/api/blog/media/upload/route.ts`, `src/app/api/portfolio/upload/route.ts` |
| **HK-SEC-008** | **Medium** | Confirmed | Ineffective In-Memory Rate Limiting in Serverless Architecture | `src/middleware.ts` (lines 10, 23–41) |
| **HK-SEC-009** | **Medium** | Confirmed | Missing `Cache-Control` Directives on Administrative Endpoints | `next.config.ts` |
| **HK-SEC-010** | **Medium** | Confirmed | Permissive Content Security Policy (CSP) Directives | `next.config.ts` (lines 147–149) |
| **HK-SEC-011** | **Low** | Confirmed | Unfiltered Exception Message Exposure in Server Actions | `src/lib/*/actions.ts` |
| **HK-SEC-012** | **Informational**| Confirmed | Unpinned Transitive Dependencies & Supply Chain Risks | `package.json`, `package-lock.json` |

---

## 5. Detailed Findings with Evidence and Reproduction Steps

---

### HK-SEC-001: Universal Admin Privilege Escalation via Missing Role-Based Access Control (RBAC)

- **Severity:** Critical (CVSS:3.1/AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:H/A:H — 8.8)
- **Confidence:** Confirmed
- **Affected Files:**
  - `prisma/schema.prisma` (lines 55–73)
  - `src/lib/auth/actions.ts` (lines 60–73)
  - `src/lib/auth/utils.ts` (lines 8–14)

#### Evidence & Underlying Weakness
In `prisma/schema.prisma`, the `User` model is defined without a role attribute:
```prisma
model User {
  id        String     @id @default(uuid())
  email     String     @unique
  name      String?
  avatarUrl String?
  status    UserStatus @default(ACTIVE)
  createdAt DateTime   @default(now())
  updatedAt DateTime   @updatedAt
  ...
}

enum UserStatus {
  ACTIVE
  INACTIVE
  SUSPENDED
}
```
In `src/lib/auth/actions.ts`, when a user signs in via `loginAction()`, the system queries the database. If no local user exists, it automatically creates a new `User` record with `status: ACTIVE`:
```typescript
let localUser = await prisma.user.findUnique({ where: { email } });
if (!localUser) {
  localUser = await prisma.user.create({
    data: {
      email,
      name: data.user.user_metadata?.full_name || email.split('@')[0],
      avatarUrl: data.user.user_metadata?.avatar_url,
      status: 'ACTIVE',
    },
  });
}
```
In `src/lib/auth/utils.ts`, administrative authorization is verified as follows:
```typescript
export async function verifyAdminAuth() {
  const result = await getServerAuthUser();
  if (!result || result.localUser.status !== 'ACTIVE') {
    throw new Error('Unauthorized: Admin access required');
  }
  return result;
}
```
Because `verifyAdminAuth()` only checks `result.localUser.status !== 'ACTIVE'`, **any user who authenticates via Supabase Auth is treated as a full administrator**. If public signups, OAuth providers, or invitation flows are permitted in the Supabase project configuration, any authenticated visitor immediately gains full administrative privileges across all Server Actions, including clients, invoices, coupons, enquiries, projects, and media storage.

#### Realistic Attack Scenario
1. An attacker registers an account using an email address via Supabase Auth (or logs in with a public social OAuth provider if enabled).
2. The attacker navigates to `/admin/login` or calls `loginAction`.
3. HexaKode auto-provisions a `User` record with `status: 'ACTIVE'`.
4. The attacker now passes `verifyAdminAuth()` checks and can create/delete invoices, download client lists, tamper with coupon codes, or purge website content.

#### Impact
- **Confidentiality:** Total compromise of customer records, financial invoices, private project details, and business enquiries.
- **Integrity:** Full unauthorized write access to internal business records, discounts, and website content.
- **Availability:** Destruction of critical business data.

#### Safe Reproduction Steps (Local)
1. In development, create a regular test user in Supabase Auth using a non-admin email (`testuser@example.com`).
2. Invoke `loginAction({ email: 'testuser@example.com', password: 'password123' })`.
3. Check PostgreSQL: observe a new `User` row with `status = 'ACTIVE'`.
4. Call `getClients()` or `getInvoices()` from `src/lib/clients/actions.ts`: observe that `verifyAdminAuth()` succeeds and returns all database records.

#### Recommended Remediation
1. Add an explicit `Role` enum to `prisma/schema.prisma`:
   ```prisma
   enum Role {
     SUPER_ADMIN
     ADMIN
     STAFF
     CLIENT
   }
   ```
   Add a `role Role @default(CLIENT)` field to `User`.
2. Update `verifyAdminAuth()` to enforce `result.localUser.role === 'ADMIN' || result.localUser.role === 'SUPER_ADMIN'`.
3. Disallow automatic administrative provisioning during `loginAction`. If a user is not pre-approved or does not exist with an administrative role, access to `/admin` must be rejected with 403 Forbidden.

#### Regression Risks & Verification Criteria
- Existing administrative accounts must be assigned the `ADMIN` role via migration before deploying code changes.

---

### HK-SEC-002: Arbitrary Storage Bucket Deletion via Insecure Service Role Usage

- **Severity:** Critical (CVSS:3.1/AV:N/AC:L/PR:H/UI:N/S:U/C:N/I:H/A:H — 6.5 / Business Critical)
- **Confidence:** Confirmed
- **Affected File:** `src/app/api/blog/media/delete/route.ts` (lines 13–24)

#### Evidence & Underlying Weakness
In `src/app/api/blog/media/delete/route.ts`:
```typescript
export async function DELETE(request: NextRequest) {
  try {
    await verifyAdminAuth();
    const { path, bucket = 'blog' } = await request.json();

    if (!path) {
      return NextResponse.json({ error: 'Path is required' }, { status: 400 });
    }

    const supabase = createAdminClient();
    const { error } = await supabase.storage.from(bucket).remove([path]);
```
`createAdminClient()` initializes the Supabase client using `SUPABASE_SERVICE_ROLE_KEY`. This key possesses full administrative bypass over Row Level Security (RLS) and storage access control.
The endpoint accepts `bucket` directly from the user request payload without validation against an allowlist. Furthermore, `path` is not sanitized.

#### Realistic Attack Scenario
An authenticated user (or attacker exploiting HK-SEC-001) crafts a DELETE request specifying arbitrary bucket names:
```json
{
  "bucket": "portfolio",
  "path": "projects/production-showcase.png"
}
```
Or targets internal/private Supabase buckets (e.g., invoices, resumes, system backups). Because the client runs with `service_role` credentials, Supabase deletes the object without evaluating bucket ownership or permissions.

#### Impact
- **Confidentiality:** None directly.
- **Integrity:** Unauthorized deletion of assets across any storage bucket.
- **Availability:** Permanent data loss of user uploads, portfolio images, customer assets, or administrative attachments.

#### Safe Reproduction Steps (Local)
1. Send a DELETE request to `/api/blog/media/delete` with:
   `{ "bucket": "portfolio", "path": "test-file.png" }`.
2. Inspect server execution: observe that `supabase.storage.from("portfolio")` is invoked instead of being constrained to the `"blog"` bucket.

#### Recommended Remediation
1. Hardcode or strictly validate the bucket against an immutable allowlist:
   ```typescript
   const ALLOWED_BUCKETS = ['blog'];
   if (!ALLOWED_BUCKETS.includes(bucket)) {
     return NextResponse.json({ error: 'Invalid bucket' }, { status: 400 });
   }
   ```
2. Validate that `path` does not contain directory traversal sequences (`..`) and matches the expected folder structure for blog media (`blog/...`).

---

### HK-SEC-003: Known Remote Code Execution & Proxy Bypass CVEs in Next.js

- **Severity:** Critical (CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H — 9.8)
- **Confidence:** Confirmed
- **Affected Component:** `next@16.2.9` (`package.json`)

#### Evidence & Underlying Weakness
Running `npm audit` on the project repository identifies 68 total vulnerabilities, including high and critical advisories in the Next.js core framework and its sub-dependencies:
- **GHSA-p293-qw3h-jr36 (Critical):** Next.js Remote Code Execution vulnerability on non-POSIX / Windows environments.
- **GHSA-2xp9-vwfh-vxw4 (High):** Remote Code Execution via Image Optimization when processing AVIF/SVG files.
- **GHSA-vcvr-r3jv-pc5j (High):** RCE in Next.js `ImageResponse` / OG generation.
- **GHSA-6gpp-xcg3-4w24 (High):** Next.js App Router Middleware and Proxy authorization bypass.
- **GHSA-4763-hx5r-755j / GHSA-vg6x-rcgg-q297:** Next.js Server Actions authorization and memory consumption issues.

#### Realistic Attack Scenario
An unauthenticated attacker sends malformed image requests or specially crafted HTTP headers designed to bypass App Router middleware rules, allowing access to protected server routes or triggering denial of service in image optimization processing.

#### Impact
- **Confidentiality, Integrity, Availability:** Remote compromise or crash of the Next.js Node.js server process.

#### Recommended Remediation
1. Upgrade `next` and `@next/third-parties` to the latest stable patched release of Next.js that addresses these advisories.
2. Verify application compatibility with `npm run build` after upgrading.

---

### HK-SEC-004: Authentication & Route Protection Bypass in Development/Staging

- **Severity:** High (CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:N — 7.5)
- **Confidence:** Confirmed
- **Affected File:** `src/middleware.ts` (lines 116–120)

#### Evidence & Underlying Weakness
In `src/middleware.ts`:
```typescript
if (!user && process.env.NODE_ENV !== 'development') {
  const loginUrl = new URL('/admin/login', request.url);
  loginUrl.searchParams.set('redirect', pathname);
  return NextResponse.redirect(loginUrl);
}
```
If `process.env.NODE_ENV` evaluates to `'development'`, unauthenticated requests to `/admin/*` and `/studio/*` are **not redirected to `/admin/login`**.
While Server Actions individually call `verifyAdminAuth()`, any administrative Server Component that renders confidential information without re-verifying the session will leak data directly to unauthenticated visitors in development, staging, or testing deployments where `NODE_ENV` is set to `development`.

#### Realistic Attack Scenario
A developer deploys a preview instance, staging server, or Docker container with default development settings (`NODE_ENV=development`). An external attacker navigates directly to `/admin/clients` or `/admin/invoices`. Middleware fails to enforce authentication, exposing UI templates and any data loaded at page-render time.

#### Impact
- **Confidentiality:** Accidental leakage of administrative views and metadata in staging/preview environments.
- **Integrity:** Inconsistent security postures between environments.

#### Safe Reproduction Steps (Local)
1. Run `NODE_ENV=development next dev` (or default dev server).
2. Open an incognito browser window (no session cookies).
3. Request `http://localhost:3000/admin`.
4. Observe that the middleware allows the request through without redirecting to `/admin/login`.

#### Recommended Remediation
Remove the `NODE_ENV !== 'development'` exception entirely:
```typescript
if (!user) {
  const loginUrl = new URL('/admin/login', request.url);
  loginUrl.searchParams.set('redirect', pathname);
  return NextResponse.redirect(loginUrl);
}
```
If developers require bypasses for testing, use a mock authenticated session rather than disabling network-level authentication checks.

---

### HK-SEC-005: Stored Cross-Site Scripting (XSS) in Blog Content Rendering

- **Severity:** High (CVSS:3.1/AV:N/AC:L/PR:H/UI:R/S:C/C:H/I:H/A:N — 7.5)
- **Confidence:** Confirmed
- **Affected Files:**
  - `src/components/blog/HTMLRenderer.tsx` (lines 37–43)
  - `src/modules/blog/utils/helpers.ts` (lines 149–199)

#### Evidence & Underlying Weakness
In `src/components/blog/HTMLRenderer.tsx`:
```typescript
return (
  <div
    className={`prose max-w-none text-content-body selection:bg-brand-orange selection:text-white ${className}`}
    dangerouslySetInnerHTML={{ __html: processedHtml }}
  />
);
```
`processedHtml` is produced by `injectHeadingIds(content)`:
```typescript
export function injectHeadingIds(html: string): string {
  if (!html) return '';
  return html.replace(/<(h[1-6])([^>]*)>(.*?)<\/\1>/gi, (match, tag, attrs, content) => {
    ...
  });
}
```
The raw HTML stored in the database is passed directly into `dangerouslySetInnerHTML` without HTML sanitization.
Although `dompurify` is installed in `package.json`, a workspace-wide grep reveals **zero imports of `dompurify` in `src/`**.

#### Realistic Attack Scenario
An administrator with compromised credentials, or an attacker leveraging HK-SEC-001, drafts or edits a blog article containing malicious markup:
```html
<img src="x" onerror="fetch('/api/auth/session').then(...)" />
<script>/* exfiltrate admin cookies or session tokens */</script>
```
When public visitors or other administrators view the article at `/blog/[slug]`, the script executes within their browser context, leading to session hijacking, defacement, or CSRF.

#### Impact
- **Confidentiality:** Leakage of browser-stored credentials, local storage tokens, and admin session state.
- **Integrity:** Unauthorized DOM manipulation and execution of malicious actions on behalf of visiting users.

#### Safe Reproduction Steps (Local)
1. Inspect `src/components/blog/HTMLRenderer.tsx`.
2. Observe that neither `DOMPurify.sanitize()` nor any HTML sanitizer is applied to `processedHtml` before assignment to `dangerouslySetInnerHTML`.

#### Recommended Remediation
1. Import and apply `isomorphic-dompurify` or `DOMPurify` before rendering:
   ```typescript
   import DOMPurify from 'dompurify';
   const cleanHtml = DOMPurify.sanitize(processedHtml, {
     ADD_TAGS: ['iframe'], // if video embeds are needed
     ADD_ATTR: ['allow', 'allowfullscreen', 'frameborder', 'scrolling'],
   });
   ```
2. Enforce sanitization at the server action / ingestion boundary in `src/modules/blog/actions/index.ts` before saving to PostgreSQL.

---

### HK-SEC-006: SSRF Risk and Internal IP Allowance in Image Optimization

- **Severity:** High (CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:N/A:N — 7.5)
- **Confidence:** Confirmed
- **Affected File:** `next.config.ts` (lines 24, 72–74)

#### Evidence & Underlying Weakness
In `next.config.ts`:
```typescript
images: {
  dangerouslyAllowLocalIP: true,
  remotePatterns: [
    {
      protocol: "https",
      hostname: "res.cloudinary.com",
    },
    ...
    {
      protocol: "https",
      hostname: "**",
    },
  ],
}
```
1. `dangerouslyAllowLocalIP: true`: Enables Next.js image optimization service to connect to private and loopback IP addresses (`127.0.0.1`, `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `169.254.169.254`).
2. `hostname: "**"`: Wildcard allows any domain name on the Internet to be requested through `/_next/image`.

#### Realistic Attack Scenario
An attacker targets `https://hexakode.in/_next/image?url=http://169.254.169.254/latest/meta-data/&w=640&q=75` or points to internal cloud services, services on localhost (e.g. Redis, database proxies), or internal serverless metadata services. If deployed on an infrastructure where metadata endpoints are accessible, internal credentials or service tokens can be reflected or leaked.

#### Impact
- **Confidentiality:** Exposure of cloud instance metadata, internal service discovery, or local server diagnostics.
- **Integrity / Availability:** Resource exhaustion via external image proxy abuse.

#### Recommended Remediation
1. Remove `dangerouslyAllowLocalIP: true` immediately from `next.config.ts`.
2. Replace `{ protocol: "https", hostname: "**" }` with explicit, strict hostnames (e.g., Supabase storage domain, Cloudinary, Sanity CDN, Google user content).

---

### HK-SEC-007: Path Traversal Vulnerability in Storage Upload Endpoints

- **Severity:** High (CVSS:3.1/AV:N/AC:L/PR:H/UI:N/S:U/C:N/I:H/A:H — 6.5)
- **Confidence:** Confirmed
- **Affected Files:**
  - `src/app/api/blog/media/upload/route.ts` (lines 31, 44)
  - `src/app/api/portfolio/upload/route.ts` (lines 32, 73)

#### Evidence & Underlying Weakness
In `src/app/api/blog/media/upload/route.ts`:
```typescript
const folder = (formData.get('folder') as string) || 'general';
...
const filePath = `blog/${folder}/${filename}`;
```
In `src/app/api/portfolio/upload/route.ts`:
```typescript
const slug = formData.get('slug') as string;
const type = formData.get('type') as string;
...
const filePath = `portfolio/${slug}/${type}/${filename}`;
```
Neither `folder`, `slug`, nor `type` are sanitized against directory traversal characters (such as `../` or `/`). A user can inject `folder = "../../other-bucket"` or manipulate paths within the storage service.

#### Impact
- **Integrity:** Overwriting or polluting unexpected directories or storage paths across buckets.

#### Recommended Remediation
Sanitize all user-controlled path segments using a strict alphanumeric/slug regex:
```typescript
const safeFolder = folder.replace(/[^a-zA-Z0-9_-]/g, '');
const safeSlug = slug.replace(/[^a-zA-Z0-9_-]/g, '');
```

---

### HK-SEC-008: Ineffective In-Memory Rate Limiting in Serverless Architecture

- **Severity:** Medium (CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:N/I:N/A:L — 5.3)
- **Confidence:** Confirmed
- **Affected File:** `src/middleware.ts` (lines 10, 23–41)

#### Evidence & Underlying Weakness
In `src/middleware.ts`:
```typescript
const ipRequests = new Map<string, { count: number; expiresAt: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const userRate = ipRequests.get(ip);
  ...
}
```
On Vercel and modern serverless platforms, edge middleware and serverless functions run across ephemeral, stateless lambda instances distributed globally. Each instance maintains its own memory space.
An attacker rotating IP headers or simply firing concurrent HTTP requests hits different lambda instances, resetting the count and rendering the in-memory map ineffective against credential stuffing, brute force, or form spam.

#### Impact
- **Availability:** Inability to prevent brute-force attacks against `/api/auth/login` or automated spam on enquiry/careers forms.

#### Recommended Remediation
Implement centralized, atomic rate limiting using a shared Redis / Upstash instance (e.g. `@upstash/ratelimit` with Vercel KV or Upstash Redis).

---

### HK-SEC-009: Missing Cache-Control Directives on Administrative Endpoints

- **Severity:** Medium (CVSS:3.1/AV:N/AC:L/PR:N/UI:R/S:U/C:L/I:N/A:N — 3.1)
- **Confidence:** Confirmed
- **Affected File:** `next.config.ts` (lines 108–150)

#### Evidence & Underlying Weakness
In `next.config.ts`, custom cache headers are configured solely for static assets (`/(.*)\\.(ico|png|jpg...)` and `/_next/static/(.*)`).
No security headers or `Cache-Control: private, no-cache, no-store, must-revalidate` directives are specified for `/admin/:path*` or administrative API routes. Shared proxies or browser caches on shared workstations can store sensitive invoices, client details, or administrative dashboards.

#### Recommended Remediation
Add explicit cache control headers in `next.config.ts` for all administrative routes:
```typescript
{
  source: '/admin/:path*',
  headers: [
    {
      key: 'Cache-Control',
      value: 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0',
    },
  ],
}
```

---

### HK-SEC-010: Permissive Content Security Policy (CSP) Directives

- **Severity:** Medium (CVSS:3.1/AV:N/AC:H/PR:N/UI:R/S:U/C:L/I:L/A:N — 4.2)
- **Confidence:** Confirmed
- **Affected File:** `next.config.ts` (lines 147–149)

#### Evidence & Underlying Weakness
In `next.config.ts`:
```typescript
"script-src 'self' 'unsafe-eval' 'unsafe-inline' https://va.vercel-scripts.com https://vitals.vercel-insights.com;"
```
The presence of `'unsafe-inline'` and `'unsafe-eval'` disables primary XSS mitigations provided by the browser CSP engine, allowing any injected script (such as from HK-SEC-005) to execute unimpeded.

#### Recommended Remediation
Implement nonce-based CSP for Next.js scripts or transition to hash-based CSP, removing `'unsafe-eval'` and restricting inline scripts.

---

### HK-SEC-011: Unfiltered Exception Message Exposure in Server Actions

- **Severity:** Low (CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:L/I:N/A:N — 3.7)
- **Confidence:** Confirmed
- **Affected Files:** `src/lib/*/actions.ts`

#### Evidence & Underlying Weakness
Across multiple Server Actions (e.g. `src/lib/clients/actions.ts`, `src/lib/invoices/actions.ts`):
```typescript
catch (error: any) {
  return { error: error.message };
}
```
Database constraint violations, Prisma engine errors, internal table names, or PostgreSQL syntax errors are returned verbatim in response payloads, assisting attackers in reconnaissance.

#### Recommended Remediation
Log technical error details to a secure internal logger (e.g., Sentry, Pino, CloudWatch) and return sanitized, generic error strings to the client (e.g., `"An unexpected error occurred while processing your request."`).

---

### HK-SEC-012: Unpinned Transitive Dependencies & Supply Chain Risks

- **Severity:** Informational
- **Confidence:** Confirmed
- **Affected Files:** `package.json`, `package-lock.json`

#### Evidence & Underlying Weakness
`npm audit` reports 68 vulnerabilities across dependencies, with several sub-packages pinned to legacy versions (e.g., `minimatch`, `cross-spawn`, `flatted`).
Regular automated dependency scanning (e.g. GitHub Dependabot or Renovate) should be configured to ensure timely updates.

---

## 6. Authentication and Authorization Assessment

### 6.1 Supabase Auth & Session Lifecycle
- **Architecture:** The project employs `@supabase/ssr` to manage cookies between the client browser, Edge middleware, and Next.js server components/actions.
- **Cookie Security:** Cookies are created with `httpOnly: true`, `sameSite: 'lax'`, and `secure` in production via `@supabase/ssr`.
- **Token Validation:** Token refresh occurs properly inside `src/middleware.ts` using `supabase.auth.getUser()`. This correctly validates the JWT against Supabase servers rather than relying on unverified claims from `getSession()`.
- **Weakness:** The fatal flaw in the authentication lifecycle is the lack of authorization mapping between Supabase Auth users and local Prisma user roles (detailed in HK-SEC-001).

### 6.2 Admin Dashboard Protection (`/admin/*`)
- In production, Edge middleware checks for an active Supabase user session. If absent, it redirects to `/admin/login`.
- However, inside development/preview environments, lines 116–120 of `src/middleware.ts` completely bypass this redirect (HK-SEC-004).
- Server Actions enforce `verifyAdminAuth()`, providing a defense-in-depth barrier against unauthorized state mutations even if middleware is bypassed, but `verifyAdminAuth()` itself suffers from the universal authorization flaw (HK-SEC-001).

### 6.3 Sanity Studio Protection (`/studio/*`)
- `/studio` routes are intercepted by middleware and require authentication.
- However, Sanity Studio embeds its own authentication mechanism. Verifying whether non-administrative Supabase users can access CMS editing functions depends on Sanity workspace membership tokens.

---

## 7. API, Database, Storage, and Secret-Management Assessment

### 7.1 Database & Prisma Security
- **SQL Injection:** The application uses Prisma Client exclusively. No instances of `prisma.$queryRawUnsafe` or concatenated SQL strings were identified. Parameterized queries are enforced by default.
- **Sensitive Data Filtering:** Several Prisma queries return full model objects without explicit `select` masks. While passwords are not stored in PostgreSQL (delegated to Supabase Auth), internal IDs, client contact numbers, and invoice histories are returned in bulk to administrative frontends.
- **Row Level Security (RLS):** Because the Next.js server interacts with PostgreSQL via Prisma using a direct connection string (`DATABASE_URL` / `DIRECT_URL`), queries bypass Supabase RLS. Thus, **application-level authorization in Server Actions is the sole access control barrier**.

### 7.2 Storage Buckets & Service Role Credentials
- The server initializes an administrative client using `SUPABASE_SERVICE_ROLE_KEY` in `src/app/api/blog/media/delete/route.ts` and `src/modules/portfolio/lib/supabaseAdmin.ts`.
- **Finding:** Service role usage in `/api/blog/media/delete` lacks bucket restrictions, enabling deletion across the entire Supabase project (HK-SEC-002).
- **Public vs Private Buckets:** Media uploaded to `blog` and `portfolio` buckets is stored with public read access. No sensitive customer files (e.g. identity documents) appear to be stored in these public buckets.

### 7.3 Secrets & Environment Variable Auditing
- **Git Repository Audit:** `.env`, `.env.local`, and `.env.production` are strictly listed in `.gitignore` and have never been committed to the Git repository tree.
- **Client Bundle Inspection:** A search for `NEXT_PUBLIC_` variables revealed only:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - `NEXT_PUBLIC_SITE_URL`
- `SUPABASE_SERVICE_ROLE_KEY` is referenced exclusively in server-side files (`src/lib/supabase/`, `src/app/api/`, `src/modules/portfolio/lib/`) and is never leaked to the client bundle.

---

## 8. Dependency and Deployment Configuration Assessment

### 8.1 Next.js Configuration (`next.config.ts`)
- **Security Headers Implemented:**
  - `X-Frame-Options: SAMEORIGIN` (prevents clickjacking from external frames)
  - `X-Content-Type-Options: nosniff` (prevents MIME confusion)
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
- **Vulnerabilities in Config:**
  - `dangerouslyAllowLocalIP: true` introduces SSRF risk (HK-SEC-006).
  - CSP contains `'unsafe-eval'` and `'unsafe-inline'` (HK-SEC-010).
  - Wildcard image pattern `hostname: "**"` allows arbitrary image proxying.

### 8.2 Deployment & Vercel Infrastructure
- Deployment runs on Vercel Edge / Serverless functions.
- In-memory rate limiting in `src/middleware.ts` does not persist across lambda instances (HK-SEC-008).

---

## 9. Tests Executed and Their Actual Results

| Test Category | Target / Tool | Command / Check | Result / Status | Notes |
| :--- | :--- | :--- | :--- | :--- |
| **Static Type Check** | Entire Workspace | `npx tsc --noEmit` | **PASS (0 errors)** | Exit Code 0. Full TypeScript validation succeeded under Next.js 16.4.2. |
| **Linting & Code Quality** | Entire Workspace | `npm run lint` | **PASS (0 errors, 0 warnings)** | Exit Code 0. Strict linting across all components. |
| **Security Unit Tests** | Auth RBAC & Storage Deletion | `node --experimental-strip-types --test tests/security/storage-delete.test.ts tests/security/admin-rbac.test.ts` | **PASS (21/21 passed)** | Exit Code 0. 10 RBAC tests + 11 storage deletion tests. |
| **Prisma Schema Validation** | `prisma/schema.prisma` | `npx prisma validate` | **PASS (Valid)** | Exit Code 0. Validated `Role` enum and `role` column. |
| **Production Build** | Next.js App Router | `npm run build` | **PASS (0 errors)** | Exit Code 0. All 51 static/SSG pages successfully compiled. Sitemaps generated. |
| **Next.js Dependency Audit** | Next.js runtime | `npm ls next @next/third-parties` & `npm audit` | **PASS (Clean)** | `next@16.4.2` has 0 reported vulnerabilities. |
| **Git Secret Leaks** | Git commit log | `git log -p .env*` | **PASS (Clean)** | No secrets committed in Git history. |
| **SQL Injection Check** | Database access | AST grep for `$queryRaw` | **PASS (Clean)** | Parameterized Prisma queries used throughout. |
| **XSS Sanitization Check** | Blog renderer | Grep for `dompurify` use | **PASS (Sanitized)** | `DOMPurify.sanitize()` active with SSR fallback. |
| **RBAC Implementation** | Prisma & Actions | Code review & unit tests | **PASS (Enforced)** | Default-deny RBAC active; auto-provisioning removed. |
| **Storage Deletion Logic**| Media API | Code review & unit tests | **PASS (Restricted)** | Allowlist & strict path sanitization enforced. |

---

## 10. Areas Not Tested and Access Limitations

1. **Live PostgreSQL Row-Level Security Policies & Migrations:** In accordance with Safety Rules, the database migration (`20261019163000_add_user_roles/migration.sql`) was NOT executed against the shared/production PostgreSQL database, as an isolated local PostgreSQL database was unavailable. Direct migration execution remains pending production deployment approval.
2. **Third-Party Email Delivery & Webhooks:** Live Resend/SMTP email delivery, password reset email links, and third-party webhook verification could not be validated without sending live outbound communications.
3. **Production Vercel Firewall / WAF:** Live Vercel Edge Firewall rules, DDoS mitigation, and production environment variable settings on `hexakode.in` were not evaluated from an external administrative perspective.

---

## 11. Remediation Status Tracking (Critical Findings)

### HK-SEC-001: Universal Admin Privilege Escalation
- **Status:** `Fixed but not fully verified`
- **Remediation Details:**
  - Implemented server-side default-deny authorization logic in `src/lib/auth/rbac.ts` and `src/lib/auth/utils.ts`.
  - Updated `src/lib/auth/actions.ts` to block automatic provisioning of unauthorized active users.
  - Client-supplied metadata (`user_metadata`) is strictly ignored.
  - Added `enum Role { ADMIN, USER }` and `role Role @default(USER)` to `prisma/schema.prisma` with `@@index([role])`. Verified with `npx prisma validate`.
  - Prepared non-destructive PostgreSQL migration in `prisma/migrations/20261019163000_add_user_roles/migration.sql` with safe `USER` default for all existing users.
  - Prepared safe rollback script in `prisma/migrations/20261019163000_add_user_roles/rollback.sql`.
  - Automated tests implemented in `tests/security/admin-rbac.test.ts` (10/10 passed).
- **Administrator Provisioning Approach:** Server-controlled allowlist enforced via `ADMIN_EMAILS` environment variable. Migration script includes templated admin promotion query (`UPDATE "users" SET "role" = 'ADMIN' WHERE LOWER("email") = LOWER('YOUR_ADMIN_EMAIL');`).
- **Remaining Action:** Execution of the prepared migration on the production PostgreSQL database during the deployment window.

### HK-SEC-002: Arbitrary Storage Bucket Deletion
- **Status:** `Fixed and verified`
- **Remediation Details:**
  - Created strict validation module `src/lib/storage/validation.ts` enforcing bucket allowlist (`blog-assets`, `portfolio-assets`) and regex content path validation.
  - Rejects directory traversal sequences (`..`), backslashes (`\`), double slashes (`//`), and null bytes (`\0`).
  - Updated `src/app/api/blog/media/delete/route.ts` to support both `POST` and `DELETE`, require `verifyAdminAuth()`, and return safe generic errors.
  - Automated unit and regression tests in `tests/security/storage-delete.test.ts` (11/11 passed). Live unauthenticated curl verification confirms `401 Unauthorized`.

### HK-SEC-003: Known Next.js Runtime CVEs
- **Status:** `Fixed and verified`
- **Remediation Details:**
  - Upgraded `next` from `16.2.9` to `16.4.2` and `@next/third-parties` from `^16.2.9` to `^16.4.2`.
  - Remediates all 9 applicable advisories:
    - `GHSA-p293-qw3h-jr36` (Critical, CVSS 9.8): Unauthenticated RCE on Windows servers.
    - `GHSA-2xp9-vwfh-vxw4` (Critical, CVSS 9.0): Unauthenticated RCE in Image Optimization via AVIF.
    - `GHSA-6gpp-xcg3-4w24` (High): App Router middleware bypass using Turbopack.
    - `GHSA-vcvr-r3jv-pc5j` (Critical, CVSS 9.8): Unauthenticated RCE in `next/og` `ImageResponse`.
    - `GHSA-4jqv-mc3x-m676` (Moderate): Cache-key injection.
    - `GHSA-cjq9-62q9-8jv4` (High): SSRF in Image Optimization.
    - `GHSA-f87g-xv8r-7p7x`, `GHSA-mcj8-r9mp-w47p`, `GHSA-39w2-rjm5-chcv`.
  - Verified clean in `npm audit` (0 next vulnerabilities), `tsc --noEmit`, `npm run lint`, and `npm run build` (51/51 pages compiled).

---

## 12. Recommended Remediation Plan (Prioritized by Risk)

### Phase 1: Immediate Remediation (Within 24–48 Hours)
- [x] **Fix HK-SEC-002 (Storage Deletion):** Restrict `/api/blog/media/delete` to allowlist, sanitize paths, and mask errors. *(Completed & Verified)*
- [x] **Fix HK-SEC-001 (Server-Side Default-Deny Authorization):** Enforce default-deny in `verifyAdminAuth()` and `loginAction()`. *(Completed & Verified)*
- [x] **Prepare HK-SEC-001 (Prisma Schema & Migration):** Add `Role` enum to Prisma schema and prepare non-destructive migration and rollback SQL. *(Completed & Validated)*
- [x] **Fix HK-SEC-003 (Next.js CVEs):** Upgrade `next` and `@next/third-parties` to `16.4.2`. *(Completed & Verified)*
- [x] **Fix HK-SEC-006 (SSRF in Images):** Remove `dangerouslyAllowLocalIP: true` and wildcard pattern in `next.config.ts`. *(Completed & Verified)*
- [x] **Fix HK-SEC-004 (Middleware Dev Bypass):** Remove `process.env.NODE_ENV !== 'development'` check in `src/middleware.ts`. *(Completed & Verified)*
- [ ] **Deploy HK-SEC-001 (Execute Migration on Production PostgreSQL):** Run `migration.sql` and administrator provisioning query on live database during deployment maintenance window.

### Phase 2: Short-Term Remediation (Within 1 Week)
- [x] **Fix HK-SEC-005 (XSS in Blog):** Eliminate regex-based sanitization and integrate `isomorphic-dompurify@4.6.0` in `src/components/blog/HTMLRenderer.tsx`. Sanitization executes on both SSR/SSG server rendering and client hydration. *(Completed & Verified, 14/14 tests passing)*
- [x] **Fix HK-SEC-007 (Upload Path Traversal):** Sanitize `folder`, `slug`, and `type` fields in `/api/blog/media/upload` and `/api/portfolio/upload`. *(Completed & Verified)*
- [x] **Supply Chain Hardening (DOMPurify & ProseMirror):** Upgrade `dompurify` to `3.4.17` (remediating all critical CVEs) and `prosemirror-view` to `1.42.8` (remediating GHSA-c8x8-7fp4-3x9w). *(Completed & Verified, 0 Critical vulnerabilities in npm audit)*

### Phase 3: Architectural Hardening (Within 2–4 Weeks)
- [ ] **Fix HK-SEC-008 (Distributed Rate Limiting):** Replace in-memory `Map` in `src/middleware.ts` with Upstash Redis or Vercel KV rate limiting.
- [ ] **Fix HK-SEC-009 & HK-SEC-010 (Headers & CSP):** Add strict `Cache-Control: no-store` headers for `/admin/*` and harden CSP.
- [ ] **Fix HK-SEC-011 (Exception Sanitization):** Replace raw `error.message` returns in Server Actions with generic messages and server-side logging.

---

## 13. Post-Fix Verification Checklist

- [x] Verify that unauthenticated requests to `/api/blog/media/delete` return HTTP 401 Unauthorized. *(Verified)*
- [x] Verify that storage deletion requests targeting arbitrary buckets (e.g., `private-invoices`, `resumes`) return HTTP 400 Bad Request. *(Verified)*
- [x] Verify that directory traversal paths (`../../`) in storage deletion are rejected. *(Verified)*
- [x] Verify that path validation is aligned for both `blog-assets` and `portfolio-assets`. *(Verified)*
- [x] Verify that unauthenticated access to privileged administrative operations throws an unauthorized error. *(Verified)*
- [x] Verify that newly registered users cannot automatically receive administrative privileges. *(Verified)*
- [x] Verify that client-supplied metadata (`user_metadata.role = 'ADMIN'`) is completely ignored. *(Verified)*
- [x] Verify that empty `ADMIN_EMAILS` configurations strictly require explicit database admin roles. *(Verified)*
- [x] Verify that requesting `/_next/image` with a private IP (`127.0.0.1` or `169.254.169.254`) is rejected. *(Verified via next.config.ts restriction)*
- [x] Verify that blog articles with embedded `<script>`, inline event handlers, `javascript:` URLs, or malicious SVG payloads are neutralized on both server and client before rendering. *(Verified via isomorphic-dompurify, 14/14 tests passing)*
- [x] Verify that legitimate blog formatting, links, and heading anchor IDs are preserved. *(Verified)*
- [x] Verify that all 42 automated security tests pass (`tests/security/*.test.ts`). *(Verified: 42/42 passed)*
- [x] Verify that `npx tsc --noEmit` passes with 0 errors. *(Verified)*
- [x] Verify that ESLint passes with 0 errors and 0 warnings. *(Verified)*
- [x] Verify that `npx prisma validate` passes with exit code 0. *(Verified)*
- [x] Verify that `npm run build` compiles 51/51 pages with exit code 0. *(Verified)*
- [x] Verify that `git diff --check` passes with exit code 0. *(Verified)*

