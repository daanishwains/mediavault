import { createFileRoute } from "@tanstack/react-router";
import { UrlDownloader } from "@/components/UrlDownloader";

export const Route = createFileRoute("/_authenticated/downloader")({
  head: () => ({ meta: [{ title: "Downloader — MediaVault AI" }] }),
  component: DownloaderPage,
});

function DownloaderPage() {
  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-xs uppercase tracking-widest text-primary font-semibold">Workspace</div>
      <h1 className="text-3xl md:text-4xl font-bold mt-1">Universal Downloader</h1>
      <p className="text-sm text-muted-foreground mt-1">Paste any supported URL — get MP4 video or MP3 audio. Owner: Daanish Wains.</p>
      <div className="mt-8">
        <UrlDownloader persistHistory />
      </div>
    </div>
  );
}
