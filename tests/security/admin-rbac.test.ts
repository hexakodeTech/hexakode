import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  assertAdminAuthorization,
  isAuthorizedAdminEmail,
} from '../../src/lib/auth/rbac.ts';


describe('HK-SEC-001: Server-Side Default-Deny RBAC & Authorization Tests', () => {
  const allowedAdminList = ['admin@hexakode.in', 'founder@hexakode.in'];

  describe('Unauthenticated Access Prevention', () => {
    it('should throw an unauthorized error when no session or context is provided', () => {
      assert.throws(
        () => assertAdminAuthorization(null, allowedAdminList),
        /Unauthorized: Authentication required/
      );
      assert.throws(
        () => assertAdminAuthorization(undefined, allowedAdminList),
        /Unauthorized: Authentication required/
      );
      assert.throws(
        () => assertAdminAuthorization({}, allowedAdminList),
        /Unauthorized: Authentication required/
      );
    });

    it('should throw an unauthorized error when Supabase user exists but local DB user is missing', () => {
      const context = {
        user: { id: 'supabase-uuid-1', email: 'guest@example.com' },
        localUser: null,
      };
      assert.throws(
        () => assertAdminAuthorization(context, allowedAdminList),
        /Unauthorized: Authentication required/
      );
    });
  });

  describe('Ordinary & Newly Registered User Restrictions', () => {
    it('should reject a newly registered user who authenticated with Supabase but is not on the admin allowlist', () => {
      const context = {
        user: {
          id: 'supabase-uuid-attacker',
          email: 'attacker@evil.com',
          user_metadata: { name: 'Attacker' },
        },
        localUser: {
          id: 'local-uuid-attacker',
          email: 'attacker@evil.com',
          status: 'ACTIVE',
        },
      };

      assert.throws(
        () => assertAdminAuthorization(context, allowedAdminList),
        /Unauthorized: Email is not authorized for administrative access/
      );
    });

    it('should reject an ordinary user with non-admin database role (e.g. USER, CLIENT)', () => {
      const context = {
        user: {
          id: 'supabase-uuid-client',
          email: 'client@example.com',
        },
        localUser: {
          id: 'local-uuid-client',
          email: 'client@example.com',
          status: 'ACTIVE',
          role: 'CLIENT',
        },
      };

      assert.throws(
        () => assertAdminAuthorization(context, allowedAdminList),
        /Unauthorized: Administrator role is required/
      );
    });

    it('should reject accounts with INACTIVE or SUSPENDED status even if email matches allowlist', () => {
      const inactiveAdminContext = {
        user: { id: 'admin-uuid-1', email: 'admin@hexakode.in' },
        localUser: {
          id: 'local-admin-1',
          email: 'admin@hexakode.in',
          status: 'INACTIVE',
          role: 'ADMIN',
        },
      };

      assert.throws(
        () => assertAdminAuthorization(inactiveAdminContext, allowedAdminList),
        /Unauthorized: Account is inactive or suspended/
      );

      const suspendedAdminContext = {
        user: { id: 'admin-uuid-2', email: 'founder@hexakode.in' },
        localUser: {
          id: 'local-admin-2',
          email: 'founder@hexakode.in',
          status: 'SUSPENDED',
          role: 'ADMIN',
        },
      };

      assert.throws(
        () => assertAdminAuthorization(suspendedAdminContext, allowedAdminList),
        /Unauthorized: Account is inactive or suspended/
      );
    });
  });

  describe('Client-Supplied Role Manipulation Resistance', () => {
    it('should ignore client-supplied user_metadata claiming role: ADMIN', () => {
      const spoofedContext = {
        user: {
          id: 'supabase-uuid-spoofer',
          email: 'spoofer@external.com',
          user_metadata: {
            role: 'ADMIN',
            isAdmin: true,
            superAdmin: true,
            claims: ['admin:all'],
          },
        },
        localUser: {
          id: 'local-uuid-spoofer',
          email: 'spoofer@external.com',
          status: 'ACTIVE',
          role: 'USER',
        },
      };

      // Ensure client metadata is completely ignored and server-enforced role takes precedence
      assert.throws(
        () => assertAdminAuthorization(spoofedContext, allowedAdminList),
        /Unauthorized: Administrator role is required/
      );
    });

    it('should ignore client-supplied metadata even if no database role field is present', () => {
      const spoofedContextNoRole = {
        user: {
          id: 'supabase-uuid-spoofer2',
          email: 'random@gmail.com',
          user_metadata: { role: 'ADMIN' },
        },
        localUser: {
          id: 'local-uuid-spoofer2',
          email: 'random@gmail.com',
          status: 'ACTIVE',
        },
      };

      assert.throws(
        () => assertAdminAuthorization(spoofedContextNoRole, allowedAdminList),
        /Unauthorized: Email is not authorized for administrative access/
      );
    });
  });

  describe('Authorized Administrator Access', () => {
    it('should permit an administrator who is active, on the allowlist, and has role: ADMIN', () => {
      const legitimateAdminContext = {
        user: {
          id: 'admin-supabase-id',
          email: 'admin@hexakode.in',
        },
        localUser: {
          id: 'admin-local-id',
          email: 'admin@hexakode.in',
          name: 'HexaKode Admin',
          status: 'ACTIVE',
          role: 'ADMIN',
        },
      };

      const result = assertAdminAuthorization(legitimateAdminContext, allowedAdminList);
      assert.equal(result.localUser.email, 'admin@hexakode.in');
      assert.equal(result.localUser.status, 'ACTIVE');
    });

    it('should support case-insensitive email matching for authorized administrators', () => {
      const upperCaseEmailContext = {
        user: { id: 'admin-1', email: 'ADMIN@HEXAKODE.IN' },
        localUser: {
          id: 'admin-1',
          email: 'Admin@HexaKode.in',
          status: 'ACTIVE',
        },
      };

      const result = assertAdminAuthorization(upperCaseEmailContext, allowedAdminList);
      assert.equal(result.localUser.status, 'ACTIVE');
    });
  });

  describe('isAuthorizedAdminEmail Helper Function', () => {
    it('should return true for configured admin emails and false for unauthorized emails', () => {
      assert.equal(isAuthorizedAdminEmail('admin@hexakode.in', allowedAdminList), true);
      assert.equal(isAuthorizedAdminEmail('founder@hexakode.in', allowedAdminList), true);
      assert.equal(isAuthorizedAdminEmail('random@hexakode.in', allowedAdminList), false);
      assert.equal(isAuthorizedAdminEmail('attacker@evil.com', allowedAdminList), false);
      assert.equal(isAuthorizedAdminEmail('', allowedAdminList), false);
      assert.equal(isAuthorizedAdminEmail(null, allowedAdminList), false);
      assert.equal(isAuthorizedAdminEmail(undefined, allowedAdminList), false);
    });
  });
});
