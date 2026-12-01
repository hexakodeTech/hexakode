-- Migration: 20261019163000_add_user_roles
-- Objective: Add Role enum and database-backed RBAC role column with safe default 'USER' (HK-SEC-001)

-- 1. CreateEnum
CREATE TYPE "Role" AS ENUM ('ADMIN', 'USER');

-- 2. AlterTable: Add role column to users with default 'USER'
-- Gives all existing and newly created users a safe, non-admin default role.
-- Does not modify existing user records or delete any data.
ALTER TABLE "users" ADD COLUMN "role" "Role" NOT NULL DEFAULT 'USER';

-- 3. CreateIndex: Index on role column for fast server-side RBAC lookups
CREATE INDEX "users_role_idx" ON "users"("role");

-- 4. Administrator Provisioning:
-- Explicitly promote designated administrator accounts only.
-- SAFETY: Do NOT promote all active accounts. Replace 'YOUR_ADMIN_EMAIL' with the verified administrator email.
-- UPDATE "users" SET "role" = 'ADMIN' WHERE LOWER("email") = LOWER('YOUR_ADMIN_EMAIL');
