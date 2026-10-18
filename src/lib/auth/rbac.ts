export interface AuthContext {
  user: {
    id: string;
    email?: string | null;
    user_metadata?: Record<string, unknown>;
  };
  localUser: {
    id: string;
    email: string;
    name?: string | null;
    status: string;
    role?: string;
  };
}

export function getConfiguredAdminEmails(): string[] {
  const envEmails = process.env.ADMIN_EMAILS;
  if (!envEmails) return [];
  return envEmails
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export function isAuthorizedAdminEmail(
  email?: string | null,
  allowlist = getConfiguredAdminEmails()
): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  if (allowlist.length > 0) {
    return allowlist.includes(normalized);
  }
  return false;
}

/**
 * Validates administrative authorization against server-enforced criteria:
 * 1. An authenticated Supabase session must be present.
 * 2. The local database account must exist and have ACTIVE status.
 * 3. The account must have an ADMIN role (if role is present on the model)
 *    and/or match the configured administrative allowlist.
 * 4. Client-supplied role claims (metadata, headers, query params) are completely ignored.
 */
export function assertAdminAuthorization(
  context: { user?: unknown; localUser?: unknown } | null | undefined,
  configuredEmails = getConfiguredAdminEmails()
): AuthContext {
  if (!context || !context.user || !context.localUser) {
    throw new Error('Unauthorized: Authentication required.');
  }

  const { user, localUser } = context as {
    user: { id: string; email?: string | null; user_metadata?: Record<string, unknown> };
    localUser: { id: string; email: string; name?: string | null; status: string; role?: string };
  };

  if (localUser.status !== 'ACTIVE') {
    throw new Error('Unauthorized: Account is inactive or suspended.');
  }

  // Explicit role verification (database role)
  if (localUser.role && localUser.role !== 'ADMIN' && localUser.role !== 'SUPER_ADMIN') {
    throw new Error('Unauthorized: Administrator role is required.');
  }

  // If ADMIN_EMAILS environment allowlist is defined, enforce it strictly
  if (configuredEmails.length > 0) {
    const userEmail = (localUser.email || user.email || '').toLowerCase();
    if (!configuredEmails.includes(userEmail)) {
      throw new Error('Unauthorized: Email is not authorized for administrative access.');
    }
  }

  return { user, localUser };
}
