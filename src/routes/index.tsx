import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import {
  Zap, Smartphone, Shield, History, LayoutDashboard, CloudOff,
  Youtube, Music2, Instagram, Facebook, Twitter, Video, ChevronRight, ArrowRight,
} from "lucide-react";
import { UrlDownloader } from "@/components/UrlDownloader";
import { Footer } from "@/components/Footer";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "MediaVault AI — Download Media From Anywhere" },
      { name: "description", content: "Fast, secure, and modern universal media downloader. MP4 + MP3 from YouTube, TikTok, Instagram, X, Facebook & more. Built by Daanish Wains." },
      { name: "author", content: "Daanish Wains" },
      { property: "og:title", content: "MediaVault AI — Universal Media Downloader" },
      { property: "og:description", content: "Download videos and audio from any platform. Built by Daanish Wains." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/" },
    ],
    links: [{ rel: "canonical", href: "/" }],
  }),
  component: Landing,
});

const platforms = [
  { name: "YouTube", icon: Youtube, color: "from-red-500/30 to-red-500/5" },
  { name: "TikTok", icon: Music2, color: "from-pink-500/30 to-cyan-400/5" },
  { name: "Instagram", icon: Instagram, color: "from-fuchsia-500/30 to-orange-400/5" },
  { name: "Facebook", icon: Facebook, color: "from-blue-500/30 to-blue-500/5" },
  { name: "X / Twitter", icon: Twitter, color: "from-zinc-300/30 to-zinc-100/5" },
  { name: "Vimeo", icon: Video, color: "from-cyan-400/30 to-cyan-400/5" },
  { name: "Dailymotion", icon: Video, color: "from-amber-400/30 to-amber-400/5" },
  { name: "SoundCloud", icon: Music2, color: "from-orange-500/30 to-orange-500/5" },
];

const features = [
  { icon: Zap, title: "Lightning Fast", body: "Optimized fetch pipeline returns links in seconds." },
  { icon: CloudOff, title: "No Software Required", body: "Works fully in the browser. No installs, no extensions." },
  { icon: Smartphone, title: "Mobile Friendly", body: "Touch-first dashboard that feels native on any device." },
  { icon: History, title: "Download History", body: "Every grab saved securely to your private vault." },
  { icon: Shield, title: "Secure Processing", body: "URLs proxied server-side. No keys ever leak to your browser." },
  { icon: LayoutDashboard, title: "Beautiful Dashboard", body: "Analytics, history, and one-click re-downloads." },
];

const testimonials = [
  { name: "Aisha R.", role: "Content Creator", body: "I batch-pull TikToks for my edits — this saved me hours. The dashboard is gorgeous." },
  { name: "Marcus L.", role: "Indie Filmmaker", body: "Cleanest downloader UX I've used. The history vault alone is worth it." },
  { name: "Priya N.", role: "Marketing Lead", body: "Looks like a real SaaS, not a sketchy tool. We use it across the team." },
];

const faqs = [
  { q: "What platforms are supported?", a: "YouTube, TikTok, Instagram, Facebook, X/Twitter, Vimeo, Dailymotion, SoundCloud and more. New platforms added regularly." },
  { q: "Can I download audio (MP3)?", a: "Yes. Every analyzed media exposes an MP3 audio option alongside the MP4 video download." },
  { q: "Where is my history stored?", a: "Securely in your private Lovable Cloud vault, protected by row-level security and your account." },
  { q: "Who built this?", a: "MediaVault AI is owned and built by Daanish Wains — a portfolio-grade SaaS demonstrating advanced frontend, backend, auth and design." },
];

function Counter({ to, suffix = "", duration = 1600 }: { to: number; suffix?: string; duration?: number }) {
  const [n, setN] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        const start = performance.now();
        const tick = (t: number) => {
          const p = Math.min(1, (t - start) / duration);
          setN(Math.floor(to * (1 - Math.pow(1 - p, 3))));
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        io.disconnect();
      }
    });
    io.observe(el);
    return () => io.disconnect();
  }, [to, duration]);
  return <div ref={ref} className="text-4xl md:text-5xl font-bold glow-text">{n.toLocaleString()}{suffix}</div>;
}

function Landing() {
  return (
    <div className="relative overflow-hidden">
      {/* Nav */}
      <header className="sticky top-0 z-40 glass border-b border-border">
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <Logo size={38} />
            <div className="leading-tight">
              <div className="font-semibold tracking-tight">MediaVault <span className="glow-text">AI</span></div>
              <div className="text-[10px] text-muted-foreground -mt-0.5">by Daanish Wains</div>
            </div>
          </Link>
          <nav className="hidden md:flex items-center gap-6 text-sm text-muted-foreground">
            <a href="#platforms" className="hover:text-foreground transition-colors">Platforms</a>
            <a href="#features" className="hover:text-foreground transition-colors">Features</a>
            <a href="#faq" className="hover:text-foreground transition-colors">FAQ</a>
          </nav>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link to="/auth" className="brand-gradient text-primary-foreground font-medium text-sm px-4 py-2 rounded-lg shadow-md shadow-primary/30 hover:scale-[1.03] transition-transform flex items-center gap-1">
              Get Started <ChevronRight className="size-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* HERO */}
      <section className="relative">
        <div className="absolute inset-0 grid-bg opacity-40 pointer-events-none" />
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 size-[600px] rounded-full bg-primary/20 blur-[140px] pointer-events-none" />
        {/* Floating cards */}
        <motion.div
          className="hidden lg:flex absolute top-32 left-8 glass rounded-2xl p-3 items-center gap-3 shadow-xl"
          animate={{ y: [0, -14, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        >
          <div className="size-10 rounded-lg bg-red-500/20 grid place-items-center"><Youtube className="size-5 text-red-300" /></div>
          <div><div className="text-xs text-muted-foreground">YouTube</div><div className="text-sm font-semibold">4K ready ✓</div></div>
        </motion.div>
        <motion.div
          className="hidden lg:flex absolute top-56 right-12 glass rounded-2xl p-3 items-center gap-3 shadow-xl"
          animate={{ y: [0, 14, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
        >
          <div className="size-10 rounded-lg bg-pink-500/20 grid place-items-center"><Music2 className="size-5 text-pink-300" /></div>
          <div><div className="text-xs text-muted-foreground">TikTok</div><div className="text-sm font-semibold">No watermark</div></div>
        </motion.div>

        <div className="max-w-5xl mx-auto px-6 pt-20 md:pt-32 pb-16 text-center relative">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass text-xs"
          >
            <span className="size-1.5 rounded-full bg-primary animate-pulse-glow" />
            Premium SaaS · Owner: Daanish Wains
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.05 }}
            className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight mt-6"
          >
            Download Media <br />
            <span className="glow-text">From Anywhere</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-base md:text-lg text-muted-foreground mt-5 max-w-2xl mx-auto"
          >
            Fast, secure, and modern Universal Media Downloader. MP4 video and MP3 audio from YouTube, TikTok, Instagram, X, Facebook and beyond.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-10 max-w-2xl mx-auto"
          >
            <UrlDownloader />
          </motion.div>
          <div className="mt-6 text-xs text-muted-foreground">
            Need history & analytics? <Link to="/auth" className="text-primary hover:underline">Create a free account</Link>
          </div>
        </div>
      </section>

      {/* PLATFORMS */}
      <section id="platforms" className="max-w-7xl mx-auto px-6 py-20">
        <SectionHead eyebrow="Supported" title="Every platform that matters" subtitle="One downloader for the whole web. Just paste a URL." />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-10">
          {platforms.map((p, i) => (
            <motion.div
              key={p.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.4, delay: i * 0.04 }}
              className={`glass rounded-2xl p-5 hover:scale-[1.03] hover:border-primary/40 transition-all cursor-default group`}
            >
              <div className={`size-12 rounded-xl glass-icon bg-gradient-to-br ${p.color} group-hover:scale-110 transition-transform`}>
                <p.icon className="size-6" />
              </div>
              <div className="mt-4 font-semibold">{p.name}</div>
              <div className="text-xs text-muted-foreground mt-1">Video + Audio</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <SectionHead eyebrow="How it works" title="Three steps. That's it." />
        <div className="grid md:grid-cols-3 gap-4 mt-10">
          {[
            { n: "01", t: "Paste URL", d: "Drop any supported link into the bar." },
            { n: "02", t: "Analyze Media", d: "We auto-detect the platform and fetch metadata." },
            { n: "03", t: "Download Instantly", d: "Grab MP4 or MP3 in one tap. Saved to your vault." },
          ].map((s, i) => (
            <motion.div
              key={s.n}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="glass rounded-2xl p-6 relative overflow-hidden"
            >
              <div className="absolute -top-6 -right-6 text-7xl font-bold text-primary/10 select-none">{s.n}</div>
              <div className="size-12 glass-icon">
                <ArrowRight className="size-5" />
              </div>
              <div className="mt-4 text-lg font-semibold">{s.t}</div>
              <div className="text-sm text-muted-foreground mt-1">{s.d}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="max-w-7xl mx-auto px-6 py-20">
        <SectionHead eyebrow="Features" title="Built for serious downloaders" />
        <div className="grid md:grid-cols-3 gap-3 mt-10">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.05 }}
              className="glass rounded-2xl p-6 hover:border-primary/40 transition-colors"
            >
              <div className="size-12 glass-icon">
                <f.icon className="size-5" />
              </div>
              <div className="mt-4 font-semibold">{f.title}</div>
              <div className="text-sm text-muted-foreground mt-1">{f.body}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* STATS */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="glass rounded-3xl p-10 md:p-14 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[
            { v: 1280000, s: "+", l: "Downloads served" },
            { v: 42, s: "+", l: "Platforms supported" },
            { v: 99, s: "%", l: "Success rate" },
            { v: 50, s: "+", l: "Countries reached" },
          ].map((s) => (
            <div key={s.l}>
              <Counter to={s.v} suffix={s.s} />
              <div className="text-xs md:text-sm text-muted-foreground mt-2">{s.l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <SectionHead eyebrow="Loved by creators" title="What people are saying" />
        <div className="grid md:grid-cols-3 gap-4 mt-10">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.07 }}
              className="glass rounded-2xl p-6"
            >
              <p className="text-sm leading-relaxed">"{t.body}"</p>
              <div className="mt-5 flex items-center gap-3">
                <div className="size-9 rounded-full brand-gradient grid place-items-center text-sm font-semibold text-primary-foreground">
                  {t.name[0]}
                </div>
                <div>
                  <div className="text-sm font-medium">{t.name}</div>
                  <div className="text-xs text-muted-foreground">{t.role}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="max-w-3xl mx-auto px-6 py-20">
        <SectionHead eyebrow="FAQ" title="Questions, answered" />
        <div className="mt-10 space-y-3">
          {faqs.map((f) => (
            <details key={f.q} className="glass rounded-2xl p-5 group">
              <summary className="cursor-pointer font-medium flex items-center justify-between list-none">
                {f.q}
                <ChevronRight className="size-4 transition-transform group-open:rotate-90 text-muted-foreground" />
              </summary>
              <p className="text-sm text-muted-foreground mt-3">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-5xl mx-auto px-6 py-16">
        <div className="glass rounded-3xl p-10 md:p-14 text-center relative overflow-hidden">
          <div className="absolute inset-0 brand-gradient opacity-10" />
          <div className="relative">
            <h3 className="text-3xl md:text-4xl font-bold">Your media. <span className="glow-text">Your vault.</span></h3>
            <p className="text-muted-foreground mt-3 max-w-xl mx-auto">Create your free account and start building a private library of everything you save.</p>
            <Link to="/auth" className="inline-flex items-center gap-2 mt-6 brand-gradient text-primary-foreground font-semibold rounded-xl px-6 py-3 shadow-lg shadow-primary/30 hover:scale-[1.03] transition-transform">
              Get started free <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

function SectionHead({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle?: string }) {
  return (
    <div className="text-center max-w-2xl mx-auto">
      <div className="inline-block text-xs uppercase tracking-widest text-primary font-semibold">{eyebrow}</div>
      <h2 className="text-3xl md:text-4xl font-bold mt-3">{title}</h2>
      {subtitle && <p className="text-muted-foreground mt-3">{subtitle}</p>}
    </div>
  );
}
