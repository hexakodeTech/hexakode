import { NextRequest, NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/modules/portfolio/lib/supabaseAdmin";
import { verifyAdminAuth } from "@/lib/auth/utils";
import { validateDeletePayload } from "@/lib/storage/validation";

async function handleDeleteRequest(req: NextRequest) {

  try {
    await verifyAdminAuth();
  } catch {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid JSON in request body" },
      { status: 400 }
    );
  }

  const validation = validateDeletePayload(body);
  if (!validation.valid || !validation.path || !validation.bucket) {
    return NextResponse.json(
      { success: false, error: validation.error || "Invalid request parameters" },
      { status: 400 }
    );
  }

  try {
    const supabase = createSupabaseAdminClient();
    const { error } = await supabase.storage.from(validation.bucket).remove([validation.path]);

    if (error) {
      console.error("[STORAGE DELETE ERROR]", error);
      return NextResponse.json(
        { success: false, error: "Failed to delete asset from storage" },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    console.error("[API ERROR: /api/blog/media/delete]", err);
    return NextResponse.json(
      { success: false, error: "Failed to delete asset" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  return handleDeleteRequest(req);
}

export async function DELETE(req: NextRequest) {
  return handleDeleteRequest(req);
}

