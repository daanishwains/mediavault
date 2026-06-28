import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useMemo, useState } from "react";
import { Trash2, Search, ExternalLink, Copy, Music2, Film } from "lucide-react";
import { listHistory, deleteDownload } from "@/lib/downloader.functions";
import { PlatformBadge } from "@/components/PlatformBadge";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/history")({
  head: () => ({ meta: [{ title: "History — MediaVault AI" }] }),
  component: HistoryPage,
});

function HistoryPage() {
  const list = useServerFn(listHistory);
  const del = useServerFn(deleteDownload);
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<string>("all");

  const { data = [], isLoading } = useQuery({ queryKey: ["history"], queryFn: () => list() });

  const platforms = useMemo(() => Array.from(new Set(data.map((d) => d.platform))), [data]);
  const filtered = useMemo(
    () => data.filter((d) =>
      (filter === "all" || d.platform === filter) &&
      (q === "" || d.title.toLowerCase().includes(q.toLowerCase()))
    ),
    [data, q, filter]
  );

  const remove = useMutation({
    mutationFn: (id: string) => del({ data: { id } }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["history"] }); toast.success("Deleted"); },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="max-w-6xl mx-auto">
      <div className="text-xs uppercase tracking-widest text-primary font-semibold">Vault</div>
      <h1 className="text-3xl md:text-4xl font-bold mt-1">Download History</h1>
      <p className="text-sm text-muted-foreground mt-1">Every download you've ever made. Owner: Daanish Wains.</p>

      <div className="flex flex-col md:flex-row gap-2 mt-6">
        <div className="glass rounded-xl flex items-center gap-2 px-3 flex-1">
          <Search className="size-4 text-muted-foreground" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by title…" className="flex-1 bg-transparent py-2.5 outline-none text-sm" />
        </div>
        <select
          value={filter} onChange={(e) => setFilter(e.target.value)}
          className="glass rounded-xl px-3 py-2.5 text-sm bg-background"
        >
          <option value="all">All platforms</option>
          {platforms.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
      </div>

      <div className="mt-6 grid gap-3">
        {isLoading && <div className="text-sm text-muted-foreground">Loading…</div>}
        {!isLoading && filtered.length === 0 && (
          <div className="glass rounded-2xl p-10 text-center text-muted-foreground">No matching downloads.</div>
        )}
        {filtered.map((d) => (
          <div key={d.id} className="glass rounded-2xl p-4 flex flex-col md:flex-row gap-4 items-start">
            <div className="size-20 md:size-24 rounded-xl overflow-hidden bg-muted/40 shrink-0 grid place-items-center">
              {d.thumbnail ? <img src={d.thumbnail} alt="" className="w-full h-full object-cover" /> : <Film className="size-6 text-muted-foreground" />}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <PlatformBadge platform={d.platform} size="sm" />
                {d.media_type === "audio" && (
                  <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-200 border border-orange-500/30">
                    <Music2 className="size-3" /> MP3
                  </span>
                )}
              </div>
              <div className="font-medium mt-1 line-clamp-2">{d.title}</div>
              <div className="text-xs text-muted-foreground mt-1">{new Date(d.created_at).toLocaleString()}</div>
            </div>
            <div className="flex gap-2 shrink-0 w-full md:w-auto">
              <a href={d.media_url} target="_blank" rel="noreferrer" className="flex-1 md:flex-none brand-gradient text-primary-foreground rounded-lg px-3 py-2 text-xs font-semibold flex items-center justify-center gap-1.5">
                <ExternalLink className="size-3.5" /> Open
              </a>
              <button
                onClick={() => { navigator.clipboard.writeText(d.media_url); toast.success("Link copied"); }}
                className="flex-1 md:flex-none rounded-lg px-3 py-2 text-xs border border-border hover:bg-accent/10 flex items-center justify-center gap-1.5"
              >
                <Copy className="size-3.5" /> Copy
              </button>
              <button
                onClick={() => remove.mutate(d.id)}
                disabled={remove.isPending}
                className="rounded-lg px-3 py-2 text-xs border border-destructive/30 text-destructive hover:bg-destructive/10 flex items-center justify-center"
              >
                <Trash2 className="size-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
