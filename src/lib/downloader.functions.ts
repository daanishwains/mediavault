import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { PLANS, type PlanId } from "@/lib/plans";


// External API URL is kept SERVER-SIDE only. Never exposed to the client bundle.
const UPSTREAM = "https://ahm7xmakki.com/api/alldl";

const urlSchema = z.object({
  url: z
    .string()
    .trim()
    .min(8, "URL too short")
    .max(2048, "URL too long")
    .url("Invalid URL")
    .refine((u) => /^https?:\/\//i.test(u), "Must start with http(s)://"),
});

function detectPlatform(url: string): string {
  const u = url.toLowerCase();
  if (u.includes("youtube.com") || u.includes("youtu.be")) return "YouTube";
  if (u.includes("tiktok.com")) return "TikTok";
  if (u.includes("instagram.com")) return "Instagram";
  if (u.includes("facebook.com") || u.includes("fb.watch")) return "Facebook";
  if (u.includes("twitter.com") || u.includes("x.com")) return "X";
  if (u.includes("vimeo.com")) return "Vimeo";
  if (u.includes("dailymotion.com")) return "Dailymotion";
  if (u.includes("reddit.com")) return "Reddit";
  if (u.includes("pinterest.com")) return "Pinterest";
  if (u.includes("snapchat.com")) return "Snapchat";
  if (u.includes("soundcloud.com")) return "SoundCloud";
  return "Web";
}

export type FetchedMedia = {
  title: string;
  videoUrl: string;
  platform: string;
  thumbnail?: string;
};

export const fetchMedia = createServerFn({ method: "POST" })
  .inputValidator((data) => urlSchema.parse(data))
  .handler(async ({ data }): Promise<FetchedMedia> => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 25_000);

    let lastError: unknown = null;
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await fetch(`${UPSTREAM}?url=${encodeURIComponent(data.url)}`, {
          signal: controller.signal,
          headers: { accept: "application/json" },
        });
        if (!res.ok) throw new Error(`Upstream returned ${res.status}`);
        const json = (await res.json()) as {
          success?: boolean;
          mediaInfo?: { title?: string; videoUrl?: string; platform?: string; thumbnail?: string };
        };
        clearTimeout(timeout);
        if (!json.success || !json.mediaInfo?.videoUrl) {
          throw new Error("Media not found or unsupported URL");
        }
        return {
          title: json.mediaInfo.title?.trim() || "Untitled media",
          videoUrl: json.mediaInfo.videoUrl,
          platform: json.mediaInfo.platform || detectPlatform(data.url),
          thumbnail: json.mediaInfo.thumbnail,
        };
      } catch (e) {
        lastError = e;
        if ((e as Error).name === "AbortError") break;
        await new Promise((r) => setTimeout(r, 600));
      }
    }
    clearTimeout(timeout);
    throw new Error(
      lastError instanceof Error ? lastError.message : "Failed to fetch media",
    );
  });

const saveSchema = z.object({
  title: z.string().min(1).max(500),
  platform: z.string().min(1).max(64),
  source_url: z.string().url().max(2048),
  media_url: z.string().url().max(4096),
  thumbnail: z.string().url().max(4096).optional().nullable(),
  media_type: z.enum(["video", "audio"]).default("video"),
});

export const saveDownload = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => saveSchema.parse(d))
  .handler(async ({ data, context }) => {
    // Resolve effective plan (handles expiry)
    const { data: prof } = await context.supabase
      .from("profiles")
      .select("plan, plan_expires_at")
      .eq("id", context.userId)
      .maybeSingle();
    const expired = prof?.plan_expires_at && new Date(prof.plan_expires_at) < new Date();
    const planId: PlanId = (expired ? "free" : (prof?.plan as PlanId | undefined)) ?? "free";
    const caps = PLANS[planId];

    // Audio gating
    if (data.media_type === "audio" && !caps.allowAudio) {
      throw new Error(`MP3 extraction is a ${PLANS.pro.name} feature. Upgrade to unlock audio downloads.`);
    }

    // Daily quota
    if (caps.dailyDownloads !== -1) {
      const since = new Date(Date.now() - 86_400_000).toISOString();
      const { count } = await context.supabase
        .from("download_history")
        .select("id", { count: "exact", head: true })
        .eq("user_id", context.userId)
        .gte("created_at", since);
      if ((count ?? 0) >= caps.dailyDownloads) {
        throw new Error(
          `Daily limit reached (${caps.dailyDownloads} on ${caps.name}). Upgrade for more downloads.`,
        );
      }
    }

    const { error, data: row } = await context.supabase
      .from("download_history")
      .insert({
        user_id: context.userId,
        title: data.title,
        platform: data.platform,
        source_url: data.source_url,
        media_url: data.media_url,
        thumbnail: data.thumbnail ?? null,
        media_type: data.media_type,
      })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return row;
  });

export const getMyPlan = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: prof } = await context.supabase
      .from("profiles")
      .select("plan, plan_expires_at")
      .eq("id", context.userId)
      .maybeSingle();
    const expired = prof?.plan_expires_at && new Date(prof.plan_expires_at) < new Date();
    const planId: PlanId = (expired ? "free" : (prof?.plan as PlanId | undefined)) ?? "free";

    const since = new Date(Date.now() - 86_400_000).toISOString();
    const { count } = await context.supabase
      .from("download_history")
      .select("id", { count: "exact", head: true })
      .eq("user_id", context.userId)
      .gte("created_at", since);

    return {
      plan: planId,
      expires_at: prof?.plan_expires_at ?? null,
      used_today: count ?? 0,
    };
  });

export const listHistory = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])

  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("download_history")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(500);
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const deleteDownload = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("download_history")
      .delete()
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
