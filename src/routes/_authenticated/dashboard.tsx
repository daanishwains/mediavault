import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { motion } from "framer-motion";
import { Download, History, TrendingUp, Activity, ArrowRight } from "lucide-react";
import { listHistory } from "@/lib/downloader.functions";
import { PlatformBadge } from "@/components/PlatformBadge";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "Overview — MediaVault AI" }] }),
  component: Overview,
});

function Overview() {
  const { user } = Route.useRouteContext();
  const fn = useServerFn(listHistory);
  const { data = [], isLoading } = useQuery({ queryKey: ["history"], queryFn: () => fn() });

  const today = new Date(); today.setHours(0, 0, 0, 0);
  const todays = data.filter((d) => new Date(d.created_at) >= today).length;
  const platformCounts = data.reduce<Record<string, number>>((acc, d) => {
    acc[d.platform] = (acc[d.platform] ?? 0) + 1; return acc;
  }, {});
  const favorite = Object.entries(platformCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "—";

  const cards = [
    { label: "Total downloads", value: data.length, icon: Download, tint: "from-primary/30 to-primary/5" },
    { label: "Today", value: todays, icon: Activity, tint: "from-accent/30 to-accent/5" },
    { label: "Favorite platform", value: favorite, icon: TrendingUp, tint: "from-fuchsia-500/30 to-fuchsia-500/5" },
    { label: "Saved in vault", value: data.length, icon: History, tint: "from-cyan-400/30 to-cyan-400/5" },
  ];

  return (
    <div className="max-w-6xl mx-auto">
      <header className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <div className="text-xs uppercase tracking-widest text-primary font-semibold">Overview</div>
          <h1 className="text-3xl md:text-4xl font-bold mt-1">Welcome back 👋</h1>
          <p className="text-muted-foreground text-sm mt-1">{user.email} · Owner: Daanish Wains</p>
        </div>
        <Link to="/downloader" className="brand-gradient text-primary-foreground font-semibold rounded-xl px-5 py-2.5 text-sm flex items-center gap-2 shadow-lg shadow-primary/30">
          New download <ArrowRight className="size-4" />
        </Link>
      </header>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-8">
        {cards.map((c, i) => (
          <motion.div
            key={c.label}
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className={`glass rounded-2xl p-5 bg-gradient-to-br ${c.tint}`}
          >
            <c.icon className="size-5 text-foreground/70" />
            <div className="text-2xl md:text-3xl font-bold mt-3">{isLoading ? "—" : c.value}</div>
            <div className="text-xs text-muted-foreground mt-1">{c.label}</div>
          </motion.div>
        ))}
      </div>

      <section className="glass rounded-2xl p-5 md:p-6 mt-6">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Recent activity</h2>
          <Link to="/history" className="text-xs text-primary hover:underline">View all</Link>
        </div>
        <div className="mt-4 divide-y divide-border">
          {isLoading && <div className="text-sm text-muted-foreground py-6">Loading…</div>}
          {!isLoading && data.length === 0 && (
            <div className="text-sm text-muted-foreground py-10 text-center">
              No downloads yet. <Link to="/downloader" className="text-primary hover:underline">Try your first one</Link>.
            </div>
          )}
          {data.slice(0, 6).map((d) => (
            <div key={d.id} className="flex items-center gap-3 py-3">
              <div className="size-10 rounded-lg overflow-hidden bg-muted/40 shrink-0">
                {d.thumbnail ? <img src={d.thumbnail} alt="" className="w-full h-full object-cover" /> : null}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium truncate">{d.title}</div>
                <div className="text-xs text-muted-foreground flex items-center gap-2 mt-0.5">
                  <PlatformBadge platform={d.platform} size="sm" />
                  <span>{new Date(d.created_at).toLocaleString()}</span>
                </div>
              </div>
              <a href={d.media_url} target="_blank" rel="noreferrer" className="text-xs text-primary hover:underline shrink-0">Open</a>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
