import { getCurrentUser } from './actions';
import { assertAdminAuthorization, AuthContext } from './rbac';

export * from './rbac';

/**
 * Validates that there is a currently authenticated Supabase user and that
 * their profile meets strict administrator authorization criteria.
 * Throws an Error if authorization fails.
 */
export async function verifyAdminAuth(): Promise<AuthContext> {
  const result = await getCurrentUser();
  if (!result) {
    throw new Error('Unauthorized: Authentication required.');
  }

  return assertAdminAuthorization(result);
}
