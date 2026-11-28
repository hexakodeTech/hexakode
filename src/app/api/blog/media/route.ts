import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/modules/portfolio/lib/supabaseAdmin";
import { verifyAdminAuth } from "@/lib/auth/utils";

interface MediaFileItem {
  name: string;
  id: string;
  bucket: string;
  path: string;
  url: string;
  metadata?: Record<string, unknown> | null;
  createdAt: string;
}

export async function GET() {
  try {
    await verifyAdminAuth();
  } catch {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const supabase = createSupabaseAdminClient();
    const mediaFiles: MediaFileItem[] = [];

    // Let's try listing from both blog-assets and portfolio-assets under blog/ subfolders
    const buckets = ["blog-assets", "portfolio-assets"];
    const subfolders = ["covers", "editor", "general"];

    for (const bucket of buckets) {
      for (const folder of subfolders) {
        const { data, error } = await supabase.storage
          .from(bucket)
          .list(`blog/${folder}`, { limit: 100, sortBy: { column: "created_at", order: "desc" } });

        if (error || !data) continue;

        for (const file of data) {
          if (file.name === ".emptyFolderPlaceholder") continue;
          
          const path = `blog/${folder}/${file.name}`;
          const { data: publicUrlData } = supabase.storage.from(bucket).getPublicUrl(path);

          mediaFiles.push({
            name: file.name,
            id: file.id || file.name,
            bucket,
            path,
            url: publicUrlData?.publicUrl || "",
            metadata: file.metadata as Record<string, unknown> | null,
            createdAt: file.created_at || new Date().toISOString(),
          });
        }
      }
    }

    // Sort by createdAt descending
    mediaFiles.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return NextResponse.json({ success: true, files: mediaFiles });
  } catch (error: unknown) {
    console.error("[GET /api/blog/media]", error);
    return NextResponse.json({ success: false, files: [] });
  }
}
