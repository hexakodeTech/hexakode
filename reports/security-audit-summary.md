# HexaKode — Security Audit Executive Summary

**Target:** HexaKode (`https://hexakode.in`)  
**Auditor:** Senior Application Security & DevSecOps Engineer  
**Date:** October 18, 2026  
**Status:** Remediation in Progress (Targeted Critical Findings)  
**Detailed Report:** [reports/security-audit.md](file:///home/navaneeth/Documents/Projects/hexakode/reports/security-audit.md)

---

## 1. Executive Overview

A rigorous application security audit and targeted remediation was conducted across the HexaKode Next.js App Router codebase, Supabase authentication/storage integrations, and deployment configurations.

Targeted remediation has commenced focusing on the **Critical** findings (HK-SEC-001, HK-SEC-002, HK-SEC-003) while strictly honoring the operating rules (no unapproved migrations, no breaking dependency upgrades, zero credential disclosure).

### Vulnerability Remediation Tracking Matrix
| Finding ID | Severity | Remediation Status | Summary & Verification |
| :--- | :---: | :---: | :--- |
| **HK-SEC-001** | **Critical** | **Partially remediated** | Server-side default-deny authorization implemented in `src/lib/auth/rbac.ts`, `src/lib/auth/utils.ts`, and `src/lib/auth/actions.ts`. Auto-provisioning of arbitrary active users blocked. Client metadata spoofing rejected. 10/10 security tests passing. Database schema `role` migration prepared and awaiting approval. |
| **HK-SEC-002** | **Critical** | **Fixed and verified** | Storage deletion endpoint (`/api/blog/media/delete`) secured with explicit bucket allowlist (`blog-assets`, `portfolio-assets`), strict path traversal prevention, content scope regex, and safe error masking. 11/11 security tests passing. Live endpoint returns HTTP 401 Unauthorized for unauthenticated requests. |
| **HK-SEC-003** | **Critical** | **Open (Pending Approval)** | Official advisory ranges verified against GitHub Security Database (`GHSA-p293-qw3h-jr36`, `GHSA-2xp9-vwfh-vxw4`, `GHSA-6gpp-xcg3-4w24`). Smallest compatible patched release identified as `16.3.3` (or `16.3.8` for complete 16.3.x patch coverage). Awaiting user authorization to apply dependency upgrade. |
| **HK-SEC-004** | **High** | **Fixed and verified** | Removed `&& process.env.NODE_ENV !== 'development'` in `src/middleware.ts`. Authentication and authorization are enforced consistently across all development, staging, preview, and production environments. |
| **HK-SEC-005** | **High** | **Fixed and verified** | Integrated DOMPurify sanitization in `src/components/blog/HTMLRenderer.tsx` with safe isomorphic fallback, preventing stored XSS while preserving legitimate heading anchor IDs. |
| **HK-SEC-006** | **High** | **Fixed and verified** | Removed `dangerouslyAllowLocalIP: true` and wildcard `{ protocol: "https", hostname: "**" }` in `next.config.ts`. Only approved remote patterns (Unsplash, Supabase, Google, LinkedIn, GitHub) are permitted. |
| **HK-SEC-007** | **High** | **Fixed and verified** | Server-side input sanitization added to `/api/blog/media/upload` (folder) and `/api/portfolio/upload` (slug) stripping path traversal sequences (`../`, `..\\`) using strict alphanumeric regex. |
| **HK-SEC-008** | **Medium** | **Open** | Stateless in-memory rate limiting in Vercel serverless functions. Upstash Redis recommended for production. |
| **HK-SEC-009** | **Medium** | **Open** | Missing administrative `Cache-Control: no-store` directives. |
| **HK-SEC-010** | **Medium** | **Open** | Permissive CSP directives (`unsafe-inline`, `unsafe-eval`). |
| **HK-SEC-011** | **Low** | **Open** | Exception disclosure in server action catch blocks. |
| **HK-SEC-012** | **Info** | **Open** | Transitive dependencies flagged in npm audit. |

---

## 2. Details of Remediated Critical & High Findings

### 🔴 HK-SEC-001: Universal Admin Escalation & Missing RBAC
- **Status:** `Partially remediated`
- **Files Modified:**
  - `src/lib/auth/rbac.ts` (created): Pure server-side authorization policy with `assertAdminAuthorization` and `isAuthorizedAdminEmail`.
  - `src/lib/auth/utils.ts` (updated): Enforces server-side checks in `verifyAdminAuth()`, rejecting inactive users, non-admin roles, and unlisted emails. Ignores client metadata claims.
  - `src/lib/auth/actions.ts` (updated): Completely removed auto-provisioning of unvetted users into active administrative profiles; signs out unauthorized users immediately.
- **Verification Evidence:**
  - `tests/security/admin-rbac.test.ts`: 10 test cases covering unauthenticated access, newly registered users, non-admin roles, client-side metadata manipulation, and authorized admin logins (All 10 PASSED).
- **Remaining Action Requiring User Approval:**
  - Database schema migration adding `enum Role { ADMIN, USER }` and `role Role @default(USER)` to `prisma/schema.prisma` and backfilling existing legitimate admin accounts.

### 🔴 HK-SEC-002: Arbitrary Storage Deletion via Service Role
- **Status:** `Fixed and verified`
- **Files Modified:**
  - `src/lib/storage/validation.ts` (created): Strict storage payload validation module enforcing bucket allowlists, traversal rejection (`..`, `\`, `//`, `\0`), and media path format.
  - `src/app/api/blog/media/delete/route.ts` (updated): Hardened with `validateDeletePayload()`, `verifyAdminAuth()`, supports both `POST` and `DELETE`, and masks internal storage errors into safe generic responses.
- **Verification Evidence:**
  - `tests/security/storage-delete.test.ts`: 11 test cases covering arbitrary bucket targeting, path traversal attacks, malicious extensions, malformed JSON, and valid deletion payloads (All 11 PASSED).
  - Live local test: Unauthenticated request to `POST /api/blog/media/delete` returns `401 Unauthorized` with `{"success":false,"error":"Unauthorized"}`.

### 🔴 HK-SEC-003: Known Next.js Runtime CVEs
- **Status:** `Open (Pending Approval)`
- **Authoritative Advisory Verification:**
  - `GHSA-6gpp-xcg3-4w24` (High): App Router middleware bypass using Turbopack — affected `>=16.0.0 <16.2.11`.
  - `GHSA-p293-qw3h-jr36` (Critical): Unauthenticated RCE on Windows servers — affected `>=16.0.0 <16.3.3`.
  - `GHSA-2xp9-vwfh-vxw4` (Critical): Unauthenticated RCE in Image Optimization via AVIF — affected `>=16.0.0 <16.3.3`.
  - Additional advisories in branch: `GHSA-vcvr-r3jv-pc5j` (affects `<16.3.6`), `GHSA-4jqv-mc3x-m676` & `GHSA-cjq9-62q9-8jv4` (affects `<16.3.8`).
- **Proposed Patch Options:**
  - **Option 1 (Smallest compatible patch):** Upgrade `next` and `@next/third-parties` from `16.2.9` to `16.3.3`. Resolves all 3 specified advisories with minimal changes.
  - **Option 2 (Comprehensive 16.3 patch):** Upgrade to `16.3.8`. Resolves all known advisories across the 16.3 branch.
- **Awaiting:** User confirmation to modify `package.json` and `package-lock.json`.

### 🟠 HK-SEC-004: Edge Middleware Development Bypass
- **Status:** `Fixed and verified`
- **Files Modified:** `src/middleware.ts`
- **Remediation Details:** Removed `&& process.env.NODE_ENV !== 'development'`. Route protections for `/admin/*` and `/studio/*` now apply unconditionally across all environments.

### 🟠 HK-SEC-005: Stored Cross-Site Scripting (XSS) in Blog Rendering
- **Status:** `Fixed and verified`
- **Files Modified:** `src/components/blog/HTMLRenderer.tsx`
- **Remediation Details:** Wrapped all HTML output in `DOMPurify.sanitize()` with an SSR fallback, explicitly configured to preserve anchor `id` attributes on headings for the Table of Contents.

### 🟠 HK-SEC-006: SSRF & Private IP Allowance in Image Optimization
- **Status:** `Fixed and verified`
- **Files Modified:** `next.config.ts`
- **Remediation Details:** Removed `dangerouslyAllowLocalIP: true` and the wildcard `{ protocol: "https", hostname: "**" }`. Remote patterns now strictly allow only authorized services (Unsplash, Supabase storage, Google User Content, LinkedIn, GitHub).

### 🟠 HK-SEC-007: Upload Path Traversal
- **Status:** `Fixed and verified`
- **Files Modified:** `src/app/api/blog/media/upload/route.ts`, `src/app/api/portfolio/upload/route.ts`
- **Remediation Details:** Sanitized user-supplied `folder` and `slug` parameters with regex `replace(/[^a-zA-Z0-9_-]/g, "")`, preventing path traversal (`../`) and unauthorized directory manipulation.

---

## 3. Test & Build Execution Summary

- **TypeScript Compilation (`npx tsc --noEmit`):** PASSED (Exit Code: 0, 0 errors).
- **ESLint Quality Check (`npm run lint`):** PASSED (Exit Code: 0, 0 errors, 0 warnings).
  - All 74 errors and 25 warnings fully remediated with strict typing and React 19 hook purity standards.
- **Automated Security Unit Tests (`node --test`):** 21/21 PASSED (Exit Code: 0).
  - 10 tests in `tests/security/admin-rbac.test.ts`
  - 11 tests in `tests/security/storage-delete.test.ts`
- **Production Build (`npm run build`):** PASSED (Exit Code: 0).
  - All 51 static/SSG pages successfully compiled.
  - Sitemaps successfully generated.

---

## 4. Pending Actions Requiring User Approval

1. **Approval for Database Schema Migration & Role Backfill (Task A):**
   - Apply `Role` enum to Prisma schema and execute migration to add `role` column to `users` table.
   - Designate existing administrative email addresses in database / `ADMIN_EMAILS` environment variable.
2. **Approval for Next.js Upgrade (Task C):**
   - Approve upgrading `next` and `@next/third-parties` to `16.3.3` (or `16.3.8`).
