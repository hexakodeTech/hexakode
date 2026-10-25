'use server';

import prisma from '@/lib/prisma';
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

export async function loginAction(email: string, password: string, ipAddress?: string) {
  const supabase = await createClient();

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    // Audit log failed login if local user exists
    const localUser = await prisma.user.findUnique({
      where: { email },
    });
    if (localUser) {
      await prisma.auditLog.create({
        data: {
          userId: localUser.id,
          action: 'LOGIN_FAILED',
          entityType: 'User',
          entityId: localUser.id,
          ipAddress,
        },
      });
    }
    return {
      success: false,
      error: error?.message || 'Authentication failed.',
    };
  }

  const supabaseUser = data.user;
  console.log("[DEBUG] Supabase Auth user authenticated successfully:", {
    id: supabaseUser.id,
    email: supabaseUser.email,
    user_metadata: supabaseUser.user_metadata,
  });

  // Find or create local user
  let localUser = await prisma.user.findFirst({
    where: {
      OR: [
        { supabaseId: supabaseUser.id },
        { email: supabaseUser.email! },
      ],
    },
  });

  console.log("[DEBUG] Local user profile search result:", localUser ? {
    id: localUser.id,
    email: localUser.email,
    supabaseId: localUser.supabaseId,
  } : "Not Found");

  const configuredAdminEmails = (process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

  const isExplicitAdmin =
    configuredAdminEmails.length > 0 &&
    configuredAdminEmails.includes(supabaseUser.email!.toLowerCase());

  if (!localUser) {
    // Default-Deny: If the user is neither pre-registered in the database nor on the explicit admin allowlist, deny access immediately.
    if (!isExplicitAdmin) {
      console.warn(`[SECURITY] Blocked unauthorized login attempt for unprovisioned user: ${supabaseUser.email}`);
      await supabase.auth.signOut();
      return {
        success: false,
        error: 'Unauthorized: You do not have permission to access the HexaKode Admin Console.',
      };
    }

    console.log("[DEBUG] Provisioning authorized administrator user profile.");
    localUser = await prisma.user.create({
      data: {
        supabaseId: supabaseUser.id,
        email: supabaseUser.email!,
        name: supabaseUser.user_metadata?.name || supabaseUser.email!.split('@')[0],
        status: 'ACTIVE',
        role: 'ADMIN',
        lastLoginAt: new Date(),
      },
    });

    console.log("[DEBUG] Provisioned authorized administrator profile successfully:", {
      id: localUser.id,
      email: localUser.email,
    });

    // Create audit log for user provisioning
    await prisma.auditLog.create({
      data: {
        userId: localUser.id,
        action: 'ADMIN_USER_PROVISIONED',
        entityType: 'User',
        entityId: localUser.id,
        ipAddress,
      },
    });
  } else {
    // Check that existing user is active
    if (localUser.status !== 'ACTIVE') {
      console.warn(`[SECURITY] Blocked login attempt for non-active user account: ${localUser.email}`);
      await supabase.auth.signOut();
      return {
        success: false,
        error: 'Unauthorized: Account is inactive or suspended.',
      };
    }

    // If an administrator allowlist is configured, enforce that existing user is listed
    if (configuredAdminEmails.length > 0 && !isExplicitAdmin) {
      console.warn(`[SECURITY] Blocked login attempt for non-admin email: ${localUser.email}`);
      await supabase.auth.signOut();
      return {
        success: false,
        error: 'Unauthorized: You do not have administrative privileges.',
      };
    }

    // Update existing user with supabaseId and lastLoginAt
    localUser = await prisma.user.update({
      where: { id: localUser.id },
      data: {
        supabaseId: supabaseUser.id,
        lastLoginAt: new Date(),
      },
    });
  }

  // Create audit log for login success
  console.log("[DEBUG] Creating login success audit log entry.");
  await prisma.auditLog.create({
    data: {
      userId: localUser.id,
      action: 'LOGIN_SUCCESS',
      entityType: 'User',
      entityId: localUser.id,
      ipAddress,
    },
  });
  console.log("[DEBUG] Login success audit log created successfully.");


  return {
    success: true,
    user: {
      id: localUser.id,
      email: localUser.email,
      name: localUser.name,
      status: localUser.status,
    },
  };
}

export async function logoutAction() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (user) {
    const localUser = await prisma.user.findFirst({
      where: {
        OR: [
          { supabaseId: user.id },
          { email: user.email! },
        ],
      },
    });

    if (localUser) {
      await prisma.auditLog.create({
        data: {
          userId: localUser.id,
          action: 'LOGOUT',
          entityType: 'User',
          entityId: localUser.id,
        },
      });
    }
  }

  await supabase.auth.signOut();
  redirect('/admin');
}

export async function requestPasswordResetAction(email: string, ipAddress?: string): Promise<{ success: boolean; message?: string; error?: string }> {
  const localUser = await prisma.user.findUnique({
    where: { email },
  });

  if (!localUser) {
    return {
      success: true,
      message: 'Password reset request submitted for admin approval.',
    };
  }

  const request = await prisma.passwordResetRequest.create({
    data: {
      userId: localUser.id,
      status: 'PENDING',
    },
  });

  await prisma.auditLog.create({
    data: {
      userId: localUser.id,
      action: 'PASSWORD_RESET_REQUEST',
      entityType: 'PasswordResetRequest',
      entityId: request.id,
      ipAddress,
    },
  });

  return {
    success: true,
    message: 'Password reset request submitted for admin approval.',
  };
}

export async function getCurrentUser() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return null;

  const localUser = await prisma.user.findFirst({
    where: {
      OR: [
        { supabaseId: user.id },
        { email: user.email! },
      ],
    },
  });

  if (!localUser) return null;

  // Auto-heal/sync supabaseId if missing
  if (!localUser.supabaseId) {
    await prisma.user.update({
      where: { id: localUser.id },
      data: { supabaseId: user.id },
    });
  }

  return {
    user,
    localUser,
  };
}

export async function getAdminUserProfile() {
  const result = await getCurrentUser();
  if (!result) return null;

  const { localUser } = result;

  return {
    name: localUser.name,
    email: localUser.email,
    status: localUser.status,
  };
}
