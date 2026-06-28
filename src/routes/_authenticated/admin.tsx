import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Shield, Mail, Search, Users, Download, Crown, Activity, Eye, Sparkles, X } from "lucide-react";
import {
  adminListUsers,
  adminListAllDownloads,
  checkIsAdmin,
  adminGetUserDetail,
  adminSetUserPlan,
} from "@/lib/admin.functions";
import { PlatformBadge } from "@/components/PlatformBadge";
import { PLANS, type PlanId } from "@/lib/plans";
import { toast } from "sonner";


export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [{ title: "Admin Console — MediaVault AI" }] }),
  component: AdminPage,
});

function AdminPage() {
  const checkFn = useServerFn(checkIsAdmin);
  const usersFn = useServerFn(adminListUsers);
  const dlFn = useServerFn(adminListAllDownloads);

  const { data: adminCheck, isLoading: checking } = useQuery({
    queryKey: ["isAdmin"],
    queryFn: () => checkFn(),
  });

  const isAdmin = adminCheck?.isAdmin === true;

  const { data: users = [], isLoading: lu } = useQuery({
    queryKey: ["admin", "users"],
    queryFn: () => usersFn(),
    enabled: isAdmin,
  });
  const { data: downloads = [], isLoading: ld } = useQuery({
    queryKey: ["admin", "downloads"],
    queryFn: () => dlFn(),
    enabled: isAdmin,
  });

  const [tab, setTab] = useState<"users" | "downloads">("users");
  const [q, setQ] = useState("");
  const [compose, setCompose] = useState<{ email: string; name: string | null } | null>(null);
  const [viewUserId, setViewUserId] = useState<string | null>(null);


  const filteredUsers = useMemo(
    () =>
      users.filter(
        (u) =>
          q === "" ||
          u.email.toLowerCase().includes(q.toLowerCase()) ||
          (u.display_name ?? "").toLowerCase().includes(q.toLowerCase()),
      ),
    [users, q],
  );
  const filteredDownloads = useMemo(
    () =>
      downloads.filter(
        (d) =>
          q === "" ||
          d.user_email.toLowerCase().includes(q.toLowerCase()) ||
          d.title.toLowerCase().includes(q.toLowerCase()) ||
          d.platform.toLowerCase().includes(q.toLowerCase()),
      ),
    [downloads, q],
  );

  if (checking) {
    return <div className="text-sm text-muted-foreground">Verifying access…</div>;
  }
  if (!isAdmin) {
    return (
      <div className="max-w-xl mx-auto glass rounded-2xl p-10 text-center">
        <Shield className="size-10 mx-auto text-destructive" />
        <h1 className="text-2xl font-bold mt-3">Access denied</h1>
        <p className="text-sm text-muted-foreground mt-2">
          Only the owner (Daanish Wains) can open the admin console. Sign in with{" "}
          <span className="font-mono text-foreground">daanishwains@gmail.com</span> to unlock.
        </p>
      </div>
    );
  }

  const totalDl = downloads.length;
  const last24 = downloads.filter(
    (d) => Date.now() - new Date(d.created_at).getTime() < 86400000,
  ).length;

  return (
    <div className="max-w-7xl mx-auto">
      <header className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <div className="text-xs uppercase tracking-widest text-primary font-semibold flex items-center gap-1.5">
            <Crown className="size-3.5" /> Owner Console
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mt-1">Admin Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Daanish Wains · {users.length} users · {totalDl} downloads
          </p>
        </div>
      </header>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-6">
        {[
          { label: "Total users", value: users.length, icon: Users, tint: "from-primary/30 to-primary/5" },
          { label: "Total downloads", value: totalDl, icon: Download, tint: "from-accent/30 to-accent/5" },
          { label: "Last 24h", value: last24, icon: Activity, tint: "from-fuchsia-500/30 to-fuchsia-500/5" },
          { label: "Admins", value: users.filter((u) => u.roles.includes("admin")).length, icon: Crown, tint: "from-amber-500/30 to-amber-500/5" },
        ].map((c, i) => (
          <motion.div
            key={c.label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
            className={`glass rounded-2xl p-5 bg-gradient-to-br ${c.tint}`}
          >
            <c.icon className="size-5 text-foreground/70" />
            <div className="text-2xl md:text-3xl font-bold mt-3">{c.value}</div>
            <div className="text-xs text-muted-foreground mt-1">{c.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Tabs + search */}
      <div className="mt-6 flex flex-col md:flex-row gap-2">
        <div className="glass rounded-xl p-1 flex">
          <button
            onClick={() => setTab("users")}
            className={`px-4 py-1.5 text-sm rounded-lg ${tab === "users" ? "brand-gradient text-primary-foreground" : "text-muted-foreground"}`}
          >
            Users
          </button>
          <button
            onClick={() => setTab("downloads")}
            className={`px-4 py-1.5 text-sm rounded-lg ${tab === "downloads" ? "brand-gradient text-primary-foreground" : "text-muted-foreground"}`}
          >
            All downloads
          </button>
        </div>
        <div className="glass rounded-xl flex items-center gap-2 px-3 flex-1">
          <Search className="size-4 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={tab === "users" ? "Search by email or name…" : "Search by user, title, platform…"}
            className="flex-1 bg-transparent py-2.5 outline-none text-sm"
          />
        </div>
      </div>

      {/* Users table */}
      {tab === "users" && (
        <div className="mt-4 glass rounded-2xl overflow-hidden">
          {lu && <div className="p-6 text-sm text-muted-foreground">Loading users…</div>}
          {!lu && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/20 text-xs uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="text-left px-4 py-3">User</th>
                    <th className="text-left px-4 py-3">Plan</th>
                    <th className="text-left px-4 py-3">Provider</th>
                    <th className="text-left px-4 py-3">Joined</th>
                    <th className="text-left px-4 py-3">Last seen</th>
                    <th className="text-right px-4 py-3">Downloads</th>
                    <th className="text-right px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-accent/5">
                      <td className="px-4 py-3">
                        <div className="font-medium flex items-center gap-2">
                          {u.display_name ?? u.email.split("@")[0]}
                          {u.roles.includes("admin") && (
                            <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-200 border border-amber-500/30 flex items-center gap-0.5">
                              <Crown className="size-2.5" /> ADMIN
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-muted-foreground">{u.email}</div>
                      </td>
                      <td className="px-4 py-3">
                        <PlanPill plan={u.plan as PlanId} />
                      </td>
                      <td className="px-4 py-3 capitalize text-xs">{u.provider}</td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {new Date(u.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {u.last_sign_in_at ? new Date(u.last_sign_in_at).toLocaleString() : "—"}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold">{u.download_count}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex gap-1.5">
                          <button
                            onClick={() => setViewUserId(u.id)}
                            className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-border hover:bg-accent/10"
                          >
                            <Eye className="size-3" /> View
                          </button>
                          <button
                            onClick={() => setCompose({ email: u.email, name: u.display_name })}
                            className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg brand-gradient text-primary-foreground font-semibold"
                          >
                            <Mail className="size-3" /> Email
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredUsers.length === 0 && (
                    <tr><td colSpan={7} className="text-center text-muted-foreground py-8">No users match.</td></tr>
                  )}

                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Downloads */}
      {tab === "downloads" && (
        <div className="mt-4 glass rounded-2xl overflow-hidden">
          {ld && <div className="p-6 text-sm text-muted-foreground">Loading downloads…</div>}
          {!ld && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/20 text-xs uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="text-left px-4 py-3">Title</th>
                    <th className="text-left px-4 py-3">User</th>
                    <th className="text-left px-4 py-3">Platform</th>
                    <th className="text-left px-4 py-3">Type</th>
                    <th className="text-left px-4 py-3">When</th>
                    <th className="text-right px-4 py-3">Link</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredDownloads.slice(0, 300).map((d) => (
                    <tr key={d.id} className="hover:bg-accent/5">
                      <td className="px-4 py-3 max-w-xs">
                        <div className="font-medium truncate">{d.title}</div>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <div>{d.user_name ?? "—"}</div>
                        <div className="text-muted-foreground">{d.user_email}</div>
                      </td>
                      <td className="px-4 py-3"><PlatformBadge platform={d.platform} size="sm" /></td>
                      <td className="px-4 py-3">
                        <span className={`text-[10px] px-2 py-0.5 rounded-full border ${d.media_type === "audio" ? "bg-orange-500/20 text-orange-200 border-orange-500/30" : "bg-primary/15 text-primary border-primary/30"}`}>
                          {d.media_type === "audio" ? "MP3" : "MP4"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">{new Date(d.created_at).toLocaleString()}</td>
                      <td className="px-4 py-3 text-right">
                        <a href={d.media_url} target="_blank" rel="noreferrer" className="text-xs text-primary hover:underline">Open</a>
                      </td>
                    </tr>
                  ))}
                  {filteredDownloads.length === 0 && (
                    <tr><td colSpan={6} className="text-center text-muted-foreground py-8">No downloads match.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {compose && <ComposeDialog target={compose} onClose={() => setCompose(null)} />}
      {viewUserId && <UserDetailDialog userId={viewUserId} onClose={() => setViewUserId(null)} />}

    </div>
  );
}

function ComposeDialog({ target, onClose }: { target: { email: string; name: string | null }; onClose: () => void }) {
  const [subject, setSubject] = useState("A message from MediaVault AI");
  const [body, setBody] = useState(
    `Hi ${target.name ?? "there"},\n\nThanks for using MediaVault AI.\n\n— Daanish Wains`,
  );

  function send() {
    const url = `mailto:${encodeURIComponent(target.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = url;
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm grid place-items-center p-4" onClick={onClose}>
      <div className="glass rounded-2xl p-6 max-w-lg w-full" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-2">
          <div className="size-9 rounded-xl brand-gradient grid place-items-center">
            <Mail className="size-4 text-primary-foreground" />
          </div>
          <div>
            <div className="font-semibold">Email user</div>
            <div className="text-xs text-muted-foreground">{target.email}</div>
          </div>
        </div>
        <label className="block text-xs text-muted-foreground mt-4 mb-1">Subject</label>
        <input
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="w-full glass rounded-lg px-3 py-2 text-sm bg-transparent border border-border outline-none focus:border-primary"
        />
        <label className="block text-xs text-muted-foreground mt-3 mb-1">Message</label>
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={6}
          className="w-full glass rounded-lg px-3 py-2 text-sm bg-transparent border border-border outline-none focus:border-primary resize-none"
        />
        <p className="text-[11px] text-muted-foreground mt-2">
          Opens in your mail app (Gmail/Outlook/Apple Mail). In-app branded sending activates after your email domain is verified in Cloud → Emails.
        </p>
        <div className="flex justify-end gap-2 mt-4">
          <button onClick={onClose} className="px-4 py-2 text-sm rounded-lg border border-border">Cancel</button>
          <button onClick={send} className="px-4 py-2 text-sm rounded-lg brand-gradient text-primary-foreground font-semibold">
            Open in mail app
          </button>
        </div>
      </div>
    </div>
  );
}

function PlanPill({ plan }: { plan: PlanId }) {
  const p = PLANS[plan] ?? PLANS.free;
  const styles: Record<PlanId, string> = {
    free: "bg-muted/40 text-muted-foreground border-border",
    pro: "bg-primary/15 text-primary border-primary/30",
    plus: "bg-amber-500/15 text-amber-200 border-amber-500/30",
  };
  return (
    <span className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full border font-semibold ${styles[plan] ?? styles.free}`}>
      {plan === "plus" && <Sparkles className="size-2.5 inline -mt-0.5 mr-0.5" />}
      {p.name}
    </span>
  );
}

function UserDetailDialog({ userId, onClose }: { userId: string; onClose: () => void }) {
  const detailFn = useServerFn(adminGetUserDetail);
  const setPlanFn = useServerFn(adminSetUserPlan);
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "user", userId],
    queryFn: () => detailFn({ data: { userId } }),
  });

  const [plan, setPlan] = useState<PlanId>("free");
  const [days, setDays] = useState<number | "">(30);

  const initialized = useMemo(() => {
    if (data && !data.plan) return false;
    return !!data;
  }, [data]);

  // hydrate selector once data lands
  if (data && plan === "free" && data.plan && data.plan !== plan && !initialized) {
    setPlan(data.plan as PlanId);
  }

  const mut = useMutation({
    mutationFn: (vars: { plan: PlanId; days: number | null }) =>
      setPlanFn({ data: { userId, plan: vars.plan, durationDays: vars.days } }),
    onSuccess: (res) => {
      toast.success(`Plan set to ${PLANS[res.plan as PlanId].name}`);
      qc.invalidateQueries({ queryKey: ["admin", "users"] });
      qc.invalidateQueries({ queryKey: ["admin", "user", userId] });
    },
    onError: (e: any) => toast.error(e?.message ?? "Failed to set plan"),
  });

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm grid place-items-center p-4" onClick={onClose}>
      <div
        className="glass rounded-2xl p-6 max-w-3xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-xs uppercase tracking-widest text-primary font-semibold">User profile</div>
            <h2 className="text-2xl font-bold mt-1">{data?.display_name ?? data?.email?.split("@")[0] ?? "Loading…"}</h2>
            <div className="text-sm text-muted-foreground">{data?.email}</div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-accent/10"><X className="size-4" /></button>
        </div>

        {isLoading || !data ? (
          <div className="text-sm text-muted-foreground py-8">Loading user details…</div>
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-5">
              <div className="glass rounded-xl p-3">
                <div className="text-[10px] uppercase text-muted-foreground">Current plan</div>
                <div className="mt-1"><PlanPill plan={data.plan as PlanId} /></div>
              </div>
              <div className="glass rounded-xl p-3">
                <div className="text-[10px] uppercase text-muted-foreground">Plan expires</div>
                <div className="text-sm font-medium mt-1">
                  {data.plan_expires_at ? new Date(data.plan_expires_at).toLocaleDateString() : "Never"}
                </div>
              </div>
              <div className="glass rounded-xl p-3">
                <div className="text-[10px] uppercase text-muted-foreground">Provider</div>
                <div className="text-sm font-medium mt-1 capitalize">{data.provider}</div>
              </div>
              <div className="glass rounded-xl p-3">
                <div className="text-[10px] uppercase text-muted-foreground">Total downloads</div>
                <div className="text-sm font-medium mt-1">{data.downloads.length}</div>
              </div>
            </div>

            {/* Plan assignment */}
            <div className="glass rounded-2xl p-4 mt-5">
              <div className="flex items-center gap-2 mb-3">
                <Crown className="size-4 text-amber-300" />
                <h3 className="font-semibold">Assign plan</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                {(Object.keys(PLANS) as PlanId[]).map((id) => {
                  const p = PLANS[id];
                  const active = plan === id;
                  return (
                    <button
                      key={id}
                      onClick={() => setPlan(id)}
                      className={`text-left rounded-xl p-3 border transition-all ${
                        active
                          ? "border-primary bg-primary/10"
                          : "border-border hover:bg-accent/5"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="font-semibold">{p.name}</div>
                        <span className="text-xs text-muted-foreground">{p.price}</span>
                      </div>
                      <div className="text-[11px] text-muted-foreground mt-1">
                        {p.dailyDownloads === -1 ? "Unlimited" : `${p.dailyDownloads}/day`} · {p.maxQualityLabel}
                        {p.allowAudio ? " · MP3" : ""}
                      </div>
                    </button>
                  );
                })}
              </div>
              <div className="flex flex-wrap items-end gap-3 mt-4">
                <div>
                  <label className="block text-[11px] text-muted-foreground mb-1">Duration (days)</label>
                  <input
                    type="number"
                    min={1}
                    max={3650}
                    value={days}
                    disabled={plan === "free"}
                    onChange={(e) => setDays(e.target.value === "" ? "" : Number(e.target.value))}
                    placeholder="Lifetime"
                    className="glass rounded-lg px-3 py-2 text-sm bg-transparent border border-border outline-none focus:border-primary w-32 disabled:opacity-40"
                  />
                </div>
                <button
                  disabled={mut.isPending}
                  onClick={() =>
                    mut.mutate({
                      plan,
                      days: plan === "free" ? null : days === "" ? null : Number(days),
                    })
                  }
                  className="px-4 py-2 text-sm rounded-lg brand-gradient text-primary-foreground font-semibold disabled:opacity-60"
                >
                  {mut.isPending ? "Saving…" : "Apply plan"}
                </button>
                <p className="text-[11px] text-muted-foreground">
                  Free has no expiry. Leave duration empty for a lifetime grant.
                </p>
              </div>
            </div>

            {/* Personal history (admin-only view) */}
            <div className="mt-5">
              <h3 className="font-semibold mb-2 flex items-center gap-2">
                <Download className="size-4" /> Download history
                <span className="text-xs text-muted-foreground font-normal">
                  (admin-only view — invisible to other users)
                </span>
              </h3>
              <div className="glass rounded-2xl overflow-hidden">
                <div className="overflow-x-auto max-h-[40vh]">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/20 text-xs uppercase tracking-wider text-muted-foreground sticky top-0">
                      <tr>
                        <th className="text-left px-3 py-2">Title</th>
                        <th className="text-left px-3 py-2">Platform</th>
                        <th className="text-left px-3 py-2">Type</th>
                        <th className="text-left px-3 py-2">When</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {data.downloads.map((d: any) => (
                        <tr key={d.id}>
                          <td className="px-3 py-2 max-w-xs"><div className="truncate">{d.title}</div></td>
                          <td className="px-3 py-2"><PlatformBadge platform={d.platform} size="sm" /></td>
                          <td className="px-3 py-2">
                            <span className={`text-[10px] px-2 py-0.5 rounded-full border ${d.media_type === "audio" ? "bg-orange-500/20 text-orange-200 border-orange-500/30" : "bg-primary/15 text-primary border-primary/30"}`}>
                              {d.media_type === "audio" ? "MP3" : "MP4"}
                            </span>
                          </td>
                          <td className="px-3 py-2 text-xs text-muted-foreground">{new Date(d.created_at).toLocaleString()}</td>
                        </tr>
                      ))}
                      {data.downloads.length === 0 && (
                        <tr><td colSpan={4} className="text-center text-muted-foreground py-6">No downloads yet.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

