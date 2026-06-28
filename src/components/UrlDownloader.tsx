import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, Sparkles, Download, Copy, Share2, Music2, Film, Check, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { fetchMedia, saveDownload, type FetchedMedia } from "@/lib/downloader.functions";
import { PlatformBadge } from "./PlatformBadge";

export function UrlDownloader({ persistHistory = false }: { persistHistory?: boolean }) {
  const [url, setUrl] = useState("");
  const [media, setMedia] = useState<FetchedMedia | null>(null);
  const [copied, setCopied] = useState(false);
  const fetchFn = useServerFn(fetchMedia);
  const saveFn = useServerFn(saveDownload);
  const qc = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (target: string) => fetchFn({ data: { url: target } }),
    onSuccess: async (data) => {
      setMedia(data);
      if (persistHistory) {
        try {
          await saveFn({
            data: {
              title: data.title,
              platform: data.platform,
              source_url: url,
              media_url: data.videoUrl,
              thumbnail: data.thumbnail ?? null,
              media_type: "video",
            },
          });
          qc.invalidateQueries({ queryKey: ["history"] });
        } catch (e) {
          console.warn(e);
        }
      }
    },
    onError: (e: Error) => toast.error(e.message || "Failed to fetch"),
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!url.trim()) return;
    setMedia(null);
    mutation.mutate(url.trim());
  }

  async function copyLink() {
    if (!media) return;
    await navigator.clipboard.writeText(media.videoUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
    toast.success("Link copied");
  }

  async function share() {
    if (!media) return;
    if (navigator.share) {
      try { await navigator.share({ title: media.title, url: media.videoUrl }); } catch {}
    } else {
      copyLink();
    }
  }

  async function saveAsMp3() {
    if (!media || !persistHistory) {
      // Without auth, just trigger download
      if (media) window.open(media.videoUrl, "_blank");
      return;
    }
    try {
      await saveFn({
        data: {
          title: media.title + " (audio)",
          platform: media.platform,
          source_url: url,
          media_url: media.videoUrl,
          thumbnail: media.thumbnail ?? null,
          media_type: "audio",
        },
      });
      qc.invalidateQueries({ queryKey: ["history"] });
      toast.success("Saved to history as audio");
    } catch (e) {
      toast.error((e as Error).message);
    }
    window.open(media.videoUrl, "_blank");
  }

  return (
    <div className="w-full">
      <form onSubmit={handleSubmit} className="glass rounded-2xl p-2 flex flex-col sm:flex-row gap-2 shadow-2xl shadow-primary/10">
        <div className="flex-1 flex items-center gap-2 px-3">
          <Sparkles className="size-4 text-primary shrink-0" />
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Paste a YouTube, TikTok, Instagram, X, Facebook URL…"
            className="flex-1 bg-transparent outline-none py-3 text-sm md:text-base placeholder:text-muted-foreground"
            inputMode="url"
            autoComplete="off"
          />
        </div>
        <button
          type="submit"
          disabled={mutation.isPending || !url}
          className="brand-gradient text-primary-foreground font-semibold rounded-xl px-6 py-3 disabled:opacity-50 transition-transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2 shadow-lg shadow-primary/30"
        >
          {mutation.isPending ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />}
          {mutation.isPending ? "Analyzing" : "Analyze"}
        </button>
      </form>

      <AnimatePresence mode="wait">
        {mutation.isPending && (
          <motion.div
            key="skel"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="glass rounded-2xl p-5 mt-4 animate-pulse"
          >
            <div className="h-40 rounded-xl bg-muted/40 mb-4" />
            <div className="h-4 w-2/3 bg-muted/40 rounded mb-2" />
            <div className="h-3 w-1/3 bg-muted/30 rounded" />
          </motion.div>
        )}

        {mutation.isError && !mutation.isPending && (
          <motion.div
            key="err"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="glass rounded-2xl p-5 mt-4 border border-destructive/40 flex items-start gap-3"
          >
            <AlertCircle className="size-5 text-destructive shrink-0 mt-0.5" />
            <div>
              <div className="font-medium">Could not fetch media</div>
              <div className="text-sm text-muted-foreground">{(mutation.error as Error).message}</div>
            </div>
          </motion.div>
        )}

        {media && !mutation.isPending && (
          <motion.div
            key={media.videoUrl}
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 24 }}
            className="glass rounded-2xl p-5 mt-4"
          >
            <div className="flex flex-col md:flex-row gap-5">
              <div className="md:w-64 shrink-0">
                <div className="aspect-video rounded-xl overflow-hidden bg-muted/30 border border-border relative">
                  {media.thumbnail ? (
                    <img src={media.thumbnail} alt={media.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full grid place-items-center text-muted-foreground">
                      <Film className="size-10" />
                    </div>
                  )}
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <PlatformBadge platform={media.platform} />
                <h3 className="text-lg md:text-xl font-semibold mt-2 line-clamp-2">{media.title}</h3>
                <p className="text-sm text-muted-foreground mt-1">Owner: Daanish Wains · Ready to download</p>

                <div className="grid grid-cols-2 md:flex flex-wrap gap-2 mt-4">
                  <a
                    href={media.videoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="brand-gradient text-primary-foreground font-semibold rounded-lg px-4 py-2.5 text-sm flex items-center justify-center gap-2 shadow-md shadow-primary/30 hover:scale-[1.02] transition-transform"
                  >
                    <Download className="size-4" /> MP4 Video
                  </a>
                  <button
                    onClick={saveAsMp3}
                    className="rounded-lg px-4 py-2.5 text-sm flex items-center justify-center gap-2 border border-border bg-secondary/40 hover:bg-secondary transition-colors"
                  >
                    <Music2 className="size-4" /> MP3 Audio
                  </button>
                  <button
                    onClick={copyLink}
                    className="rounded-lg px-3 py-2.5 text-sm flex items-center justify-center gap-2 border border-border hover:bg-accent/10 transition-colors"
                  >
                    {copied ? <Check className="size-4 text-primary" /> : <Copy className="size-4" />}
                    Copy
                  </button>
                  <button
                    onClick={share}
                    className="rounded-lg px-3 py-2.5 text-sm flex items-center justify-center gap-2 border border-border hover:bg-accent/10 transition-colors"
                  >
                    <Share2 className="size-4" /> Share
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
