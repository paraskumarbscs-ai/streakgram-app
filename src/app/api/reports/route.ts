import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getAppEnvironment } from "@/lib/config/env";
import { reportPostSchema } from "@/lib/validation/schemas";

export async function POST(request: Request) {
  const env = getAppEnvironment();
  if (env.mode !== "live" || !env.supabaseConfigured) {
    return NextResponse.json(
      { error: "Reports API requires Live Production Mode." },
      { status: 400 }
    );
  }

  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = reportPostSchema.safeParse({ reason: body?.reason });
    if (!parsed.success || !body?.postId) {
      return NextResponse.json(
        { error: parsed.error?.issues[0]?.message || "Invalid report." },
        { status: 400 }
      );
    }

    const admin = createSupabaseAdminClient();
    const { error } = await admin.from("post_reports").insert({
      post_id: body.postId,
      reporter_id: user.id,
      reason: parsed.data.reason,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Server error" },
      { status: 500 }
    );
  }
}
