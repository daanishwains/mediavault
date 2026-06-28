import { Youtube, Music2, Instagram, Facebook, Twitter, Video, Globe } from "lucide-react";

const map: Record<string, { icon: typeof Globe; tint: string }> = {
  YouTube: { icon: Youtube, tint: "from-red-500/30 to-red-500/10 text-red-300" },
  TikTok: { icon: Music2, tint: "from-pink-500/30 to-cyan-400/10 text-pink-200" },
  Instagram: { icon: Instagram, tint: "from-fuchsia-500/30 to-orange-400/10 text-fuchsia-200" },
  Facebook: { icon: Facebook, tint: "from-blue-500/30 to-blue-500/10 text-blue-200" },
  X: { icon: Twitter, tint: "from-zinc-300/30 to-zinc-100/10 text-zinc-100" },
  Twitter: { icon: Twitter, tint: "from-sky-400/30 to-sky-400/10 text-sky-200" },
  Vimeo: { icon: Video, tint: "from-cyan-400/30 to-cyan-400/10 text-cyan-200" },
  Dailymotion: { icon: Video, tint: "from-amber-400/30 to-amber-400/10 text-amber-200" },
  SoundCloud: { icon: Music2, tint: "from-orange-500/30 to-orange-500/10 text-orange-200" },
};

export function PlatformBadge({ platform, size = "md" }: { platform: string; size?: "sm" | "md" | "lg" }) {
  const cfg = map[platform] ?? { icon: Globe, tint: "from-primary/30 to-accent/10 text-foreground" };
  const Icon = cfg.icon;
  const sizing = size === "sm" ? "px-2 py-0.5 text-[10px]" : size === "lg" ? "px-3 py-1.5 text-sm" : "px-2.5 py-1 text-xs";
  const iconSize = size === "sm" ? "size-3" : size === "lg" ? "size-4" : "size-3.5";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r ${cfg.tint} border border-white/10 ${sizing} font-medium`}
    >
      <Icon className={iconSize} />
      {platform}
    </span>
  );
}
