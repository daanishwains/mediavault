import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { motion } from "framer-motion";
import { Sparkles, Loader2, Mail, Lock, ArrowRight } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in — MediaVault AI" },
      { name: "description", content: "Sign in to your MediaVault AI account by Daanish Wains." },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) nav({ to: "/dashboard", replace: true });
    });
  }, [nav]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email, password,
          options: { emailRedirectTo: window.location.origin + "/dashboard" },
        });
        if (error) throw error;
        toast.success("Account created. Signing you in…");
      }
      const { error: signInErr } = await supabase.auth.signInWithPassword({ email, password });
      if (signInErr) throw signInErr;
      nav({ to: "/dashboard", replace: true });
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  async function google() {
    const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin });
    if (result.error) { toast.error(result.error.message || "Google sign-in failed"); return; }
    if (result.redirected) return;
    nav({ to: "/dashboard", replace: true });
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="hidden lg:flex relative overflow-hidden border-r border-border">
        <div className="absolute inset-0 grid-bg opacity-30" />
        <div className="absolute -top-24 -left-24 size-[500px] rounded-full bg-primary/30 blur-[140px]" />
        <div className="absolute bottom-0 right-0 size-[400px] rounded-full bg-accent/20 blur-[120px]" />
        <div className="relative z-10 p-12 flex flex-col justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="size-10 rounded-xl brand-gradient grid place-items-center shadow-lg shadow-primary/30">
              <Sparkles className="size-5 text-primary-foreground" />
            </div>
            <div>
              <div className="font-semibold text-lg">MediaVault <span className="text-primary">AI</span></div>
              <div className="text-xs text-muted-foreground">by Daanish Wains</div>
            </div>
          </Link>
          <div>
            <h2 className="text-4xl font-bold leading-tight">
              Your media. <br /> <span className="glow-text">Your private vault.</span>
            </h2>
            <p className="text-muted-foreground mt-4 max-w-md">
              Save every download to a secure, searchable library. MP4 + MP3 from every major platform — built by Daanish Wains.
            </p>
          </div>
          <div className="text-xs text-muted-foreground">© {new Date().getFullYear()} · Owner: Daanish Wains</div>
        </div>
      </div>

      <div className="flex items-center justify-center p-6 md:p-12">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md"
        >
          <div className="flex items-center gap-2 lg:hidden mb-6">
            <div className="size-9 rounded-xl brand-gradient grid place-items-center">
              <Sparkles className="size-5 text-primary-foreground" />
            </div>
            <div className="font-semibold">MediaVault AI</div>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold">
            {mode === "signin" ? "Welcome back" : "Create your account"}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {mode === "signin" ? "Sign in to your vault." : "Start downloading with history & analytics."}
          </p>

          <button
            onClick={google}
            className="mt-6 w-full glass rounded-xl py-3 px-4 flex items-center justify-center gap-3 hover:bg-secondary/50 transition-colors font-medium"
          >
            <svg viewBox="0 0 24 24" className="size-5"><path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.7 3.8-5.5 3.8-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.4l2.6-2.5C16.7 3.2 14.5 2.2 12 2.2 6.5 2.2 2 6.7 2 12.2s4.5 10 10 10c5.8 0 9.6-4.1 9.6-9.8 0-.7-.1-1.2-.2-1.7H12z"/></svg>
            Continue with Google
          </button>

          <div className="flex items-center gap-3 my-5 text-xs text-muted-foreground">
            <div className="flex-1 h-px bg-border" /> OR <div className="flex-1 h-px bg-border" />
          </div>

          <form onSubmit={submit} className="space-y-3">
            <label className="block">
              <div className="text-xs text-muted-foreground mb-1.5 ml-1">Email</div>
              <div className="glass rounded-xl flex items-center gap-2 px-3">
                <Mail className="size-4 text-muted-foreground" />
                <input
                  type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                  className="flex-1 bg-transparent py-3 outline-none text-sm" placeholder="you@example.com"
                />
              </div>
            </label>
            <label className="block">
              <div className="text-xs text-muted-foreground mb-1.5 ml-1">Password</div>
              <div className="glass rounded-xl flex items-center gap-2 px-3">
                <Lock className="size-4 text-muted-foreground" />
                <input
                  type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)}
                  className="flex-1 bg-transparent py-3 outline-none text-sm" placeholder="••••••••"
                />
              </div>
            </label>
            <button
              type="submit" disabled={loading}
              className="w-full brand-gradient text-primary-foreground font-semibold rounded-xl py-3 flex items-center justify-center gap-2 shadow-lg shadow-primary/30 disabled:opacity-50 hover:scale-[1.01] transition-transform"
            >
              {loading ? <Loader2 className="size-4 animate-spin" /> : <ArrowRight className="size-4" />}
              {mode === "signin" ? "Sign in" : "Create account"}
            </button>
          </form>

          <div className="text-sm text-muted-foreground text-center mt-6">
            {mode === "signin" ? "New here?" : "Already have an account?"}{" "}
            <button onClick={() => setMode(mode === "signin" ? "signup" : "signin")} className="text-primary hover:underline">
              {mode === "signin" ? "Create an account" : "Sign in"}
            </button>
          </div>
          <div className="text-xs text-muted-foreground text-center mt-8">
            Owner: <span className="text-foreground font-medium">Daanish Wains</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
