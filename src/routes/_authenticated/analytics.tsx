import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useMemo } from "react";
import { listHistory } from "@/lib/downloader.functions";
import { PlatformBadge } from "@/components/PlatformBadge";

export const Route = createFileRoute("/_authenticated/analytics")({
  head: () => ({ meta: [{ title: "Analytics — MediaVault AI" }] }),
  component: AnalyticsPage,
});

function AnalyticsPage() {
  const list = useServerFn(listHistory);
  const { data = [] } = useQuery({ queryKey: ["history"], queryFn: () => list() });

  const { byPlatform, byDay, totalAudio, totalVideo } = useMemo(() => {
    const platforms: Record<string, number> = {};
    const days: Record<string, number> = {};
    let audio = 0, video = 0;
    for (const d of data) {
      platforms[d.platform] = (platforms[d.platform] ?? 0) + 1;
      const day = new Date(d.created_at).toISOString().slice(0, 10);
      days[day] = (days[day] ?? 0) + 1;
      if (d.media_type === "audio") audio++; else video++;
    }
    return {
      byPlatform: Object.entries(platforms).sort((a, b) => b[1] - a[1]),
      byDay: Object.entries(days).sort((a, b) => a[0].localeCompare(b[0])).slice(-14),
      totalAudio: audio, totalVideo: video,
    };
  }, [data]);

  const maxPlat = Math.max(1, ...byPlatform.map(([, v]) => v));
  const maxDay = Math.max(1, ...byDay.map(([, v]) => v));

  return (
    <div className="max-w-6xl mx-auto">
      <div className="text-xs uppercase tracking-widest text-primary font-semibold">Insights</div>
      <h1 className="text-3xl md:text-4xl font-bold mt-1">Analytics</h1>
      <p className="text-sm text-muted-foreground mt-1">Trends from your vault · Owner: Daanish Wains</p>

      <div className="grid md:grid-cols-3 gap-3 mt-8">
        <div className="glass rounded-2xl p-5">
          <div className="text-xs text-muted-foreground">Total</div>
          <div className="text-3xl font-bold mt-1">{data.length}</div>
        </div>
        <div className="glass rounded-2xl p-5">
          <div className="text-xs text-muted-foreground">Videos (MP4)</div>
          <div className="text-3xl font-bold mt-1 text-primary">{totalVideo}</div>
        </div>
        <div className="glass rounded-2xl p-5">
          <div className="text-xs text-muted-foreground">Audio (MP3)</div>
          <div className="text-3xl font-bold mt-1 text-accent">{totalAudio}</div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-3 mt-6">
        <section className="glass rounded-2xl p-5">
          <h3 className="font-semibold">By platform</h3>
          <div className="mt-4 space-y-3">
            {byPlatform.length === 0 && <div className="text-sm text-muted-foreground">No data yet.</div>}
            {byPlatform.map(([p, v]) => (
              <div key={p}>
                <div className="flex items-center justify-between text-xs mb-1">
                  <PlatformBadge platform={p} size="sm" />
                  <span className="text-muted-foreground">{v}</span>
                </div>
                <div className="h-2 rounded-full bg-muted/40 overflow-hidden">
                  <div className="h-full brand-gradient" style={{ width: `${(v / maxPlat) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="glass rounded-2xl p-5">
          <h3 className="font-semibold">Last 14 days</h3>
          <div className="mt-4 flex items-end gap-1.5 h-40">
            {byDay.length === 0 && <div className="text-sm text-muted-foreground self-center">No data yet.</div>}
            {byDay.map(([day, v]) => (
              <div key={day} className="flex-1 flex flex-col items-center gap-1">
                <div className="w-full rounded-t brand-gradient" style={{ height: `${(v / maxDay) * 100}%`, minHeight: 4 }} title={`${day}: ${v}`} />
                <div className="text-[9px] text-muted-foreground">{day.slice(5)}</div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
