'use server';

import prisma from '@/lib/prisma';
import { AdminEnquiry } from '@/types/admin';
import { revalidatePath } from 'next/cache';
import { after } from 'next/server';
import { verifyAdminAuth } from '@/lib/auth/utils';
import {
  type EnquiryInput,
  type YearEndOfferInput,
  validateEnquiryInput,
  validateYearEndOfferInput,
} from './validation';
import {
  OFFER_BUDGET_MARKER,
  OFFER_PLACEHOLDER_EMAIL,
} from '@/config/year-end-offer';
import {
  appendSourceLineToNote,
  parseSourceLineFromNote,
} from '@/lib/year-end-offer/utm';
import { notifyNewEnquiry } from './notify';

function scheduleEnquiryNotification(
  input: Parameters<typeof notifyNewEnquiry>[0]
) {
  try {
    after(async () => {
      await notifyNewEnquiry(input);
    });
  } catch {
    // Outside request context (e.g. unit tests); fire-and-forget without blocking
    void notifyNewEnquiry(input);
  }
}

export type { EnquiryInput, YearEndOfferInput };

/**
 * Submits a new contact form enquiry, writes it to the database,
 * and records an ENQUIRY_CREATED audit log.
 */
export async function submitEnquiryAction(data: EnquiryInput | FormData) {
  let raw: Record<string, unknown>;
  if (typeof FormData !== 'undefined' && data instanceof FormData) {
    raw = {
      name: data.get('name') ?? '',
      email: data.get('email') ?? '',
      phone: data.get('phone') || null,
      company: data.get('company') || null,
      service: data.get('projectType') || data.get('service') || '',
      budget: data.get('budget') || '',
      couponCode: data.get('couponCode') || null,
      message: data.get('message') ?? '',
      botField: data.get('botField') || null,
    };
  } else {
    raw = data as Record<string, unknown>;
  }

  // Honeypot spam protection
  if (raw.botField && String(raw.botField).trim().length > 0) {
    return { success: true };
  }

  const parsed = validateEnquiryInput(raw);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || 'Invalid form submission details.',
    };
  }

  const payload = parsed.data;

  try {
    let verifiedCouponCode: string | null = null;
    let referrerName: string | null = null;
    
    if (payload.couponCode && payload.couponCode.trim().length > 0) {
      const uppercased = payload.couponCode.trim().toUpperCase();

      const coupon = await prisma.coupon.findUnique({
        where: { code: uppercased },
      });

      if (!coupon) {
        return { success: false, error: 'Invalid referral code.' };
      }
      if (!coupon.enabled) {
        return { success: false, error: 'Invalid referral code.' };
      }
      
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const start = new Date(coupon.startDate.getFullYear(), coupon.startDate.getMonth(), coupon.startDate.getDate());
      
      if (today < start) {
        return { success: false, error: 'Referral code is not active yet.' };
      }
      
      if (coupon.expiryType === 'custom' && coupon.expiryDate) {
        const expiry = new Date(coupon.expiryDate.getFullYear(), coupon.expiryDate.getMonth(), coupon.expiryDate.getDate());
        if (today > expiry) {
          return { success: false, error: 'Invalid referral code.' };
        }
      }
      
      if (coupon.currentEnquiries >= coupon.maxLimit) {
        return { success: false, error: 'Invalid referral code.' };
      }

      verifiedCouponCode = uppercased;
      referrerName = coupon.referrerName;
    }

    const enquiry = await prisma.$transaction(async (tx) => {
      // Create new enquiry
      const newEnquiry = await tx.enquiry.create({
        data: {
          name: payload.name,
          email: payload.email,
          phone: payload.phone || null,
          company: payload.company || null,
          service: payload.service,
          budget: payload.budget,
          couponCode: verifiedCouponCode,
          referralCode: verifiedCouponCode,
          referredBy: referrerName,
          message: payload.message,
          status: 'NEW',
        },
      });

      // Increment coupon count if used
      if (verifiedCouponCode) {
        await tx.coupon.update({
          where: { code: verifiedCouponCode },
          data: {
            currentEnquiries: { increment: 1 },
          },
        });
      }

      return newEnquiry;
    });

    // Audit log link to first active user
    const systemUser = await prisma.user.findFirst({
      where: { status: 'ACTIVE' },
    });

    if (systemUser) {
      await prisma.auditLog.create({
        data: {
          userId: systemUser.id,
          action: 'ENQUIRY_CREATED',
          entityType: 'Enquiry',
          entityId: enquiry.id,
        },
      });
    }

    // Revalidate paths to clear Next.js caches
    try {
      revalidatePath('/admin/dashboard');
      revalidatePath('/admin/enquiries');
      revalidatePath('/admin/coupons');
    } catch {
      // Revalidation may fail gracefully outside an active HTTP request context (e.g. testing)
    }

    scheduleEnquiryNotification({
      source: 'Contact form',
      name: payload.name,
      business: payload.company,
      phone: payload.phone,
      email: payload.email,
      requirement: `${payload.service}${payload.budget ? ` (${payload.budget})` : ''}`,
      note: payload.message,
      createdAt: enquiry.createdAt,
    });

    return { success: true };
  } catch (error: unknown) {
    console.error('Enquiry creation error:', error);
    const msg = error instanceof Error ? error.message : 'Database error saving enquiry.';
    return { success: false, error: msg };
  }
}

/**
 * Returns all enquiries in the database formatted for the admin panel.
 */
export async function getEnquiriesAction(): Promise<AdminEnquiry[]> {
  await verifyAdminAuth();
  try {
    const list = await prisma.enquiry.findMany({
      orderBy: { createdAt: 'desc' },
    });

    return list.map((e) => ({
      id: e.id,
      name: e.name,
      email: e.email,
      phone: e.phone || '',
      company: e.company || '',
      projectType: e.service || '',
      budget: e.budget || '',
      couponCode: e.couponCode || '',
      referralCode: e.referralCode || e.couponCode || '',
      referredBy: e.referredBy || '',
      message: e.message,
      date: e.createdAt.toISOString().split('T')[0],
      status: e.status === 'NEW' ? 'New' : e.status === 'ARCHIVED' ? 'Archived' : 'Reviewed',
    }));
  } catch (error) {
    console.error('Error fetching enquiries:', error);
    return [];
  }
}

/**
 * Updates status of an enquiry in the database.
 */
export async function updateEnquiryStatusAction(
  id: string,
  status: 'NEW' | 'IN_PROGRESS' | 'RESPONDED' | 'CLOSED' | 'ARCHIVED'
) {
  await verifyAdminAuth();
  try {
    await prisma.enquiry.update({
      where: { id },
      data: { status },
    });

    // Revalidate paths
    revalidatePath('/admin/dashboard');
    revalidatePath('/admin/enquiries');

    return { success: true };
  } catch (error) {
    console.error('Error updating enquiry status:', error);
    return { success: false, error: 'Failed to update enquiry status.' };
  }
}

/**
 * Deletes an enquiry from the database.
 */
export async function deleteEnquiryAction(id: string) {
  await verifyAdminAuth();
  try {
    // 1. Fetch the enquiry to check if it had a referral/coupon code
    const enquiry = await prisma.enquiry.findUnique({
      where: { id },
      select: { couponCode: true, referralCode: true },
    });

    if (!enquiry) {
      return { success: false, error: 'Enquiry not found.' };
    }

    const { couponCode, referralCode } = enquiry;
    const codeToSync = referralCode || couponCode;

    // 2. Delete the enquiry
    await prisma.enquiry.delete({
      where: { id },
    });

    // 3. If a referral/coupon was used, dynamically count and sync stats
    if (codeToSync) {
      const coupon = await prisma.coupon.findUnique({
        where: { code: codeToSync },
      });

      if (coupon) {
        const count = await prisma.enquiry.count({
          where: {
            OR: [
              { couponCode: codeToSync },
              { referralCode: codeToSync }
            ]
          },
        });

        await prisma.coupon.update({
          where: { code: codeToSync },
          data: {
            currentEnquiries: count,
          },
        });
      }
    }

    // 4. Revalidate paths
    revalidatePath('/admin/dashboard');
    revalidatePath('/admin/enquiries');
    revalidatePath('/admin/coupons');

    return { success: true };
  } catch (error) {
    console.error('Error deleting enquiry:', error);
    return { success: false, error: 'Failed to delete enquiry.' };
  }
}

/**
 * Returns dashboard metrics and the 5 most recent enquiries.
 */
export async function getDashboardEnquiryStatsAction() {
  await verifyAdminAuth();
  try {
    const total = await prisma.enquiry.count();
    const unread = await prisma.enquiry.count({
      where: { status: 'NEW' },
    });
    const list = await prisma.enquiry.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
    });

    const recent = list.map((e) => ({
      id: e.id,
      name: e.name,
      email: e.email,
      phone: e.phone || '',
      company: e.company || '',
      projectType: e.service || '',
      message: e.message,
      date: e.createdAt.toISOString().split('T')[0],
      status: e.status === 'NEW' ? 'New' as const : 'Reviewed' as const,
    }));

    return {
      total,
      unread,
      recent,
    };
  } catch (error) {
    console.error('Error fetching dashboard enquiry stats:', error);
    return {
      total: 0,
      unread: 0,
      recent: [],
    };
  }
}

/**
 * Submits a Year-End Offer quote request, writes it to the enquiries table,
 * and records an ENQUIRY_CREATED audit log.
 */
export async function submitYearEndOfferAction(
  data: YearEndOfferInput
): Promise<{ success: boolean; error?: string }> {
  if (data.botField && data.botField.trim().length > 0) {
    return { success: true };
  }

  const parsed = validateYearEndOfferInput(data);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || 'Please check your details and try again.',
    };
  }

  const payload = parsed.data;
  const enrichedMessage = appendSourceLineToNote(payload.note, payload.utm, 2000);

  try {
    const enquiry = await prisma.enquiry.create({
      data: {
        name: payload.name,
        email: payload.email || OFFER_PLACEHOLDER_EMAIL,
        phone: payload.phone || null,
        company: payload.business || null,
        service: `Year-End Offer: ${payload.service}`,
        budget: OFFER_BUDGET_MARKER,
        message: enrichedMessage || 'Year-end offer quote request',
        status: 'NEW',
      },
    });

    const systemUser = await prisma.user.findFirst({
      where: { status: 'ACTIVE' },
    });

    if (systemUser) {
      await prisma.auditLog.create({
        data: {
          userId: systemUser.id,
          action: 'ENQUIRY_CREATED',
          entityType: 'Enquiry',
          entityId: enquiry.id,
        },
      });
    }

    try {
      revalidatePath('/admin/dashboard');
      revalidatePath('/admin/enquiries');
    } catch {
      // Revalidation may fail gracefully outside an active HTTP request context
    }

    const parsedSource = parseSourceLineFromNote(enquiry.message);
    scheduleEnquiryNotification({
      source: 'Year-end offer',
      name: payload.name,
      business: payload.business,
      phone: payload.phone,
      email: payload.email,
      requirement: `Year-End Offer: ${payload.service}`,
      note: payload.note || null,
      sourceLine: parsedSource.sourceLine,
      createdAt: enquiry.createdAt,
    });

    return { success: true };
  } catch (error: unknown) {
    console.error('Year-end offer enquiry error:', error);
    return {
      success: false,
      error: 'Could not send your request right now. Please try again or message us on WhatsApp.',
    };
  }
}
