-- Rollback Migration: 20261019163000_add_user_roles
-- Objective: Safely revert Role enum and role column while preserving all user records intact.

-- 1. DropIndex
DROP INDEX IF EXISTS "users_role_idx";

-- 2. AlterTable: Drop role column
ALTER TABLE "users" DROP COLUMN IF EXISTS "role";

-- 3. DropEnum: Drop Role enum type
DROP TYPE IF EXISTS "Role";
