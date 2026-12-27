import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getAppEnvironment } from "@/lib/config/env";
import type { ReactionType } from "@/lib/data/types";

const ALLOWED_TYPES: ReactionType[] = ["fire", "clap", "boost"];

export async function POST(request: Request) {
  const env = getAppEnvironment();
  if (env.mode !== "live" || !env.supabaseConfigured) {
    return NextResponse.json(
      { error: "Reactions API requires Live Production Mode." },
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

    const { postId, type } = (await request.json()) as {
      postId?: string;
      type?: ReactionType;
    };
    if (!postId || !type || !ALLOWED_TYPES.includes(type)) {
      return NextResponse.json(
        { error: "Invalid reaction payload." },
        { status: 400 }
      );
    }

    const admin = createSupabaseAdminClient();
    const { data: existing } = await admin
      .from("reactions")
      .select("id")
      .eq("post_id", postId)
      .eq("user_id", user.id)
      .eq("type", type)
      .maybeSingle();

    if (existing) {
      await admin.from("reactions").delete().eq("id", existing.id);
      return NextResponse.json({ active: false });
    }

    const { error: insertErr } = await admin.from("reactions").insert({
      post_id: postId,
      user_id: user.id,
      type,
    });
    if (insertErr) {
      return NextResponse.json({ error: insertErr.message }, { status: 400 });
    }

    const [{ data: post }, { data: actor }] = await Promise.all([
      admin.from("posts").select("user_id, category").eq("id", postId).single(),
      admin.from("profiles").select("full_name").eq("id", user.id).single(),
    ]);

    if (post && post.user_id !== user.id) {
      const emoji = type === "fire" ? "🔥" : type === "clap" ? "👏" : "🚀";
      await admin.from("notifications").insert({
        user_id: post.user_id,
        actor_id: user.id,
        type: "reaction",
        title: `${actor?.full_name || "Someone"} reacted ${emoji}`,
        body: `Reacted to your ${post.category} check-in.`,
        link_url: "/feed",
      });
    }

    return NextResponse.json({ active: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Server error" },
      { status: 500 }
    );
  }
}
