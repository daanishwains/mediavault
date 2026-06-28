import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";


async function assertAdmin(supabase: any, userId: string) {
  const { data, error } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
  if (error) throw new Error(error.message);
  if (!data) throw new Error("Forbidden: admin only");
}

// Public — never throws. Returns { isAdmin: false } when unauthenticated so
// the layout can render the nav without crashing during sign-in/out races.
export const checkIsAdmin = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const { getRequestHeader } = await import("@tanstack/react-start/server");
    const token = getRequestHeader("authorization")?.replace(/^Bearer\s+/i, "");
    if (!token) return { isAdmin: false };
    const { createClient } = await import("@supabase/supabase-js");
    const sb = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_PUBLISHABLE_KEY!, {
      global: { headers: { Authorization: `Bearer ${token}` } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: userRes } = await sb.auth.getUser();
    if (!userRes.user) return { isAdmin: false };
    const { data } = await sb.rpc("has_role", { _user_id: userRes.user.id, _role: "admin" });
    return { isAdmin: !!data };
  } catch {
    return { isAdmin: false };
  }
});

export const adminListUsers = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    // List auth users (need admin for last_sign_in_at)
    const { data: usersRes, error: uErr } = await supabaseAdmin.auth.admin.listUsers({
      page: 1,
      perPage: 200,
    });
    if (uErr) throw new Error(uErr.message);

    const ids = usersRes.users.map((u) => u.id);

    const [{ data: profiles }, { data: roles }, { data: downloads }] = await Promise.all([
      supabaseAdmin.from("profiles").select("id, display_name, plan, plan_expires_at").in("id", ids),
      supabaseAdmin.from("user_roles").select("user_id, role").in("user_id", ids),
      supabaseAdmin.from("download_history").select("user_id").in("user_id", ids),
    ]);

    const profileMap = new Map((profiles ?? []).map((p) => [p.id, p]));
    const roleMap = new Map<string, string[]>();
    for (const r of roles ?? []) {
      const arr = roleMap.get(r.user_id) ?? [];
      arr.push(r.role);
      roleMap.set(r.user_id, arr);
    }
    const countMap = new Map<string, number>();
    for (const d of downloads ?? []) {
      countMap.set(d.user_id, (countMap.get(d.user_id) ?? 0) + 1);
    }

    return usersRes.users.map((u) => {
      const p = profileMap.get(u.id);
      const expired = p?.plan_expires_at && new Date(p.plan_expires_at) < new Date();
      return {
        id: u.id,
        email: u.email ?? "",
        display_name: p?.display_name ?? null,
        created_at: u.created_at,
        last_sign_in_at: u.last_sign_in_at ?? null,
        email_confirmed_at: u.email_confirmed_at ?? null,
        provider: (u.app_metadata as any)?.provider ?? "email",
        roles: roleMap.get(u.id) ?? [],
        download_count: countMap.get(u.id) ?? 0,
        plan: (expired ? "free" : (p?.plan as string | undefined)) ?? "free",
        plan_expires_at: p?.plan_expires_at ?? null,
      };
    });
  });


export const adminListAllDownloads = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: downloads, error } = await supabaseAdmin
      .from("download_history")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(1000);
    if (error) throw new Error(error.message);

    const ids = Array.from(new Set((downloads ?? []).map((d) => d.user_id)));
    const { data: profiles } = await supabaseAdmin
      .from("profiles")
      .select("id, email, display_name")
      .in("id", ids);
    const pmap = new Map((profiles ?? []).map((p) => [p.id, p]));

    return (downloads ?? []).map((d) => ({
      ...d,
      user_email: pmap.get(d.user_id)?.email ?? "unknown",
      user_name: pmap.get(d.user_id)?.display_name ?? null,
    }));
  });

// Admin: full detail for one user (profile + all their downloads).
export const adminGetUserDetail = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ userId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const [{ data: userRes }, { data: profile }, { data: roles }, { data: downloads }] =
      await Promise.all([
        supabaseAdmin.auth.admin.getUserById(data.userId),
        supabaseAdmin.from("profiles").select("*").eq("id", data.userId).maybeSingle(),
        supabaseAdmin.from("user_roles").select("role").eq("user_id", data.userId),
        supabaseAdmin
          .from("download_history")
          .select("*")
          .eq("user_id", data.userId)
          .order("created_at", { ascending: false })
          .limit(500),
      ]);

    return {
      id: data.userId,
      email: userRes?.user?.email ?? profile?.email ?? "",
      display_name: profile?.display_name ?? null,
      created_at: userRes?.user?.created_at ?? null,
      last_sign_in_at: userRes?.user?.last_sign_in_at ?? null,
      provider: (userRes?.user?.app_metadata as any)?.provider ?? "email",
      plan: profile?.plan ?? "free",
      plan_expires_at: profile?.plan_expires_at ?? null,
      roles: (roles ?? []).map((r) => r.role),
      downloads: downloads ?? [],
    };
  });

// Admin: assign a plan to a user (optional expiry in days; null = never).
export const adminSetUserPlan = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z
      .object({
        userId: z.string().uuid(),
        plan: z.enum(["free", "pro", "plus"]),
        durationDays: z.number().int().min(1).max(3650).nullable().optional(),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const expires =
      data.plan === "free" || !data.durationDays
        ? null
        : new Date(Date.now() + data.durationDays * 86_400_000).toISOString();

    const { error } = await supabaseAdmin
      .from("profiles")
      .update({ plan: data.plan, plan_expires_at: expires })
      .eq("id", data.userId);
    if (error) throw new Error(error.message);
    return { ok: true, plan: data.plan, expires_at: expires };
  });

