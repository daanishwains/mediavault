import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Eye, EyeOff, KeyRound, ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/_authenticated/settings")({
  head: () => ({ meta: [{ title: "Settings — MediaVault AI" }] }),
  component: SettingsPage,
});

// Secret reveal phrase. Only when this is typed verbatim does the placeholder
// "API Key" field appear (the actual upstream URL is still server-only).
const SECRET_PHRASE = "DAANISH&ZAIM";

function SettingsPage() {
  const { user } = Route.useRouteContext();
  const [phrase, setPhrase] = useState("");
  const [show, setShow] = useState(false);

  const unlocked = phrase === SECRET_PHRASE;

  return (
    <div className="max-w-3xl mx-auto">
      <div className="text-xs uppercase tracking-widest text-primary font-semibold">Account</div>
      <h1 className="text-3xl md:text-4xl font-bold mt-1">Settings</h1>
      <p className="text-sm text-muted-foreground mt-1">Owner: Daanish Wains</p>

      <section className="glass rounded-2xl p-5 mt-8">
        <h2 className="font-semibold">Profile</h2>
        <div className="grid grid-cols-2 gap-4 mt-4 text-sm">
          <div>
            <div className="text-xs text-muted-foreground">Email</div>
            <div className="font-medium truncate">{user.email}</div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground">User ID</div>
            <div className="font-mono text-xs truncate">{user.id}</div>
          </div>
        </div>
      </section>

      <section className="glass rounded-2xl p-5 mt-4 border border-primary/20">
        <div className="flex items-center gap-2">
          <ShieldCheck className="size-5 text-primary" />
          <h2 className="font-semibold">Owner Console</h2>
        </div>
        <p className="text-xs text-muted-foreground mt-1">
          Restricted area. Type the owner phrase to reveal API metadata. (Authorized: Daanish Wains.)
        </p>
        <div className="mt-4 glass rounded-xl flex items-center gap-2 px-3 border border-border">
          <KeyRound className="size-4 text-muted-foreground" />
          <input
            value={phrase}
            onChange={(e) => setPhrase(e.target.value)}
            placeholder="See API Key (enter owner phrase)"
            className="flex-1 bg-transparent outline-none py-3 text-sm font-mono tracking-wider"
            type={show ? "text" : "password"}
          />
          <button onClick={() => setShow((s) => !s)} className="text-muted-foreground hover:text-foreground">
            {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>

        {unlocked ? (
          <div className="mt-4 rounded-xl border border-primary/30 bg-primary/5 p-4 space-y-2">
            <div className="flex items-center gap-2 text-primary text-sm font-medium">
              <ShieldCheck className="size-4" /> Access granted
            </div>
            <div className="text-xs text-muted-foreground">
              The upstream provider URL is intentionally proxied server-side and is never shipped to the browser bundle. As the owner, you have authority to retrieve it from the secure server console. Only Daanish Wains can view the full key.
            </div>
            <div className="font-mono text-xs bg-background/60 rounded-lg p-3 border border-border break-all">
              UPSTREAM_PROVIDER · proxied through server-only handler<br />
              endpoint: ********************** (visible in server console only)
            </div>
          </div>
        ) : phrase.length > 0 ? (
          <div className="mt-3 text-xs text-destructive">Phrase incorrect. Only the owner can view this.</div>
        ) : null}
      </section>

      <section className="glass rounded-2xl p-5 mt-4">
        <h2 className="font-semibold">About</h2>
        <p className="text-sm text-muted-foreground mt-2">
          MediaVault AI is a portfolio-grade Universal Media Downloader designed and built by{" "}
          <span className="text-foreground font-medium">Daanish Wains</span>. It demonstrates premium SaaS design,
          server-side API proxying, authentication, row-level security and analytics.
        </p>
      </section>
    </div>
  );
}
