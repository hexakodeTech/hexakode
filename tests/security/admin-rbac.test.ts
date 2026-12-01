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

  describe('Missing or Empty ADMIN_EMAILS Behavior', () => {
    it('should permit an active user with explicit role: ADMIN when allowlist is empty', () => {
      const adminNoAllowlistContext = {
        user: { id: 'admin-standalone', email: 'verified-admin@hexakode.in' },
        localUser: {
          id: 'admin-standalone-local',
          email: 'verified-admin@hexakode.in',
          status: 'ACTIVE',
          role: 'ADMIN',
        },
      };

      const result = assertAdminAuthorization(adminNoAllowlistContext, []);
      assert.equal(result.localUser.role, 'ADMIN');
      assert.equal(result.localUser.status, 'ACTIVE');
    });

    it('should reject non-admin users (role: USER) when allowlist is empty', () => {
      const userNoAllowlistContext = {
        user: { id: 'user-id', email: 'user@example.com' },
        localUser: {
          id: 'user-local',
          email: 'user@example.com',
          status: 'ACTIVE',
          role: 'USER',
        },
      };

      assert.throws(
        () => assertAdminAuthorization(userNoAllowlistContext, []),
        /Unauthorized: Administrator role is required/
      );
    });

    it('should reject unprovisioned accounts without database role when allowlist is empty', () => {
      const unprovisionedContext = {
        user: { id: 'random-id', email: 'random@example.com' },
        localUser: {
          id: 'random-local',
          email: 'random@example.com',
          status: 'ACTIVE',
        },
      };

      assert.throws(
        () => assertAdminAuthorization(unprovisionedContext, []),
        /Unauthorized: Administrator role is required/
      );
    });

    it('should reject inactive/suspended administrators even when allowlist is empty', () => {
      const inactiveAdminContext = {
        user: { id: 'admin-inactive', email: 'admin@hexakode.in' },
        localUser: {
          id: 'admin-inactive-local',
          email: 'admin@hexakode.in',
          status: 'INACTIVE',
          role: 'ADMIN',
        },
      };

      assert.throws(
        () => assertAdminAuthorization(inactiveAdminContext, []),
        /Unauthorized: Account is inactive or suspended/
      );

      const suspendedAdminContext = {
        user: { id: 'admin-suspended', email: 'admin@hexakode.in' },
        localUser: {
          id: 'admin-suspended-local',
          email: 'admin@hexakode.in',
          status: 'SUSPENDED',
          role: 'ADMIN',
        },
      };

      assert.throws(
        () => assertAdminAuthorization(suspendedAdminContext, []),
        /Unauthorized: Account is inactive or suspended/
      );
    });
  });

  describe('Mixed-Case and Whitespace Email Normalization', () => {
    it('should normalize and match mixed-case allowlist emails against lowercase user emails', () => {
      const mixedCaseAllowlist = ['Admin@HexaKode.In', '  Founder@HexaKode.IN  '];
      const lowercaseContext = {
        user: { id: 'admin-1', email: 'admin@hexakode.in' },
        localUser: {
          id: 'admin-1',
          email: 'admin@hexakode.in',
          status: 'ACTIVE',
          role: 'ADMIN',
        },
      };

      const result = assertAdminAuthorization(lowercaseContext, mixedCaseAllowlist);
      assert.equal(result.localUser.email, 'admin@hexakode.in');
    });

    it('should normalize and match user emails with leading or trailing whitespace', () => {
      const whitespaceContext = {
        user: { id: 'admin-2', email: '  admin@hexakode.in  ' },
        localUser: {
          id: 'admin-2',
          email: '  admin@hexakode.in  ',
          status: 'ACTIVE',
          role: 'ADMIN',
        },
      };

      const result = assertAdminAuthorization(whitespaceContext, allowedAdminList);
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

    it('should handle mixed-case and whitespace strings in isAuthorizedAdminEmail', () => {
      assert.equal(isAuthorizedAdminEmail('  ADMIN@HEXAKODE.IN  ', allowedAdminList), true);
      assert.equal(isAuthorizedAdminEmail('FOUNDER@hexakode.in', allowedAdminList), true);
      assert.equal(isAuthorizedAdminEmail('admin@hexakode.in', ['  Admin@HexaKode.In  ']), true);
    });
  });
});
