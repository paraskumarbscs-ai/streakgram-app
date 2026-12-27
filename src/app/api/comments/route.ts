import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getAppEnvironment } from "@/lib/config/env";
import { commentSchema } from "@/lib/validation/schemas";

export async function POST(request: Request) {
  const env = getAppEnvironment();
  if (env.mode !== "live" || !env.supabaseConfigured) {
    return NextResponse.json(
      { error: "Comments API requires Live Production Mode." },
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
    const parsed = commentSchema.safeParse({ content: body?.content });
    if (!parsed.success || !body?.postId) {
      return NextResponse.json(
        { error: parsed.error?.issues[0]?.message || "Invalid comment." },
        { status: 400 }
      );
    }

    const admin = createSupabaseAdminClient();
    const { data: comment, error } = await admin
      .from("comments")
      .insert({
        post_id: body.postId,
        user_id: user.id,
        content: parsed.data.content,
      })
      .select("*")
      .single();

    if (error || !comment) {
      return NextResponse.json(
        { error: error?.message || "Failed to add comment." },
        { status: 400 }
      );
    }

    const [{ data: post }, { data: actor }] = await Promise.all([
      admin.from("posts").select("user_id").eq("id", body.postId).single(),
      admin.from("profiles").select("*").eq("id", user.id).single(),
    ]);

    if (post && post.user_id !== user.id) {
      await admin.from("notifications").insert({
        user_id: post.user_id,
        actor_id: user.id,
        type: "comment",
        title: `${actor?.full_name || "Someone"} commented on your check-in`,
        body: `"${parsed.data.content.slice(0, 100)}"`,
        link_url: "/feed",
      });
    }

    return NextResponse.json({
      comment: { ...comment, author: actor ?? undefined },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Server error" },
      { status: 500 }
    );
  }
}
