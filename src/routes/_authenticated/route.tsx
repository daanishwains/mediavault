import { createFileRoute, Outlet, redirect, Link, useRouter, useRouterState } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { LayoutDashboard, Download, History, BarChart3, Settings, LogOut, Crown } from "lucide-react";
import { useQueryClient, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { checkIsAdmin } from "@/lib/admin.functions";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) throw redirect({ to: "/auth" });
    return { user: data.user };
  },
  component: ProtectedLayout,
});

const nav = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { to: "/downloader", label: "Downloader", icon: Download },
  { to: "/history", label: "History", icon: History },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/settings", label: "Settings", icon: Settings },
] as const;

function ProtectedLayout() {
  const { user } = Route.useRouteContext();
  const router = useRouter();
  const qc = useQueryClient();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const checkAdminFn = useServerFn(checkIsAdmin);
  const { data: adminCheck } = useQuery({ queryKey: ["isAdmin"], queryFn: () => checkAdminFn() });
  const isAdmin = adminCheck?.isAdmin === true;
  const navItems = isAdmin ? [...nav, { to: "/admin" as const, label: "Admin", icon: Crown }] : nav;

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    router.navigate({ to: "/auth", replace: true });
  }

  return (
    <div className="min-h-screen flex w-full">
      <aside className="hidden md:flex w-64 flex-col glass border-r border-border p-4 gap-2 sticky top-0 h-screen">
        <Link to="/dashboard" className="flex items-center gap-2.5 px-2 py-3">
          <Logo size={38} />
          <div className="leading-tight">
            <div className="font-semibold tracking-tight">MediaVault</div>
            <div className="text-xs text-muted-foreground">AI Downloader</div>
          </div>
        </Link>
        <nav className="flex flex-col gap-1 mt-2">
          {navItems.map((n) => {
            const active = pathname === n.to;
            return (
              <Link
                key={n.to}
                to={n.to}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                  active
                    ? "bg-primary/15 text-foreground border border-primary/30"
                    : "text-muted-foreground hover:bg-accent/10 hover:text-foreground"
                }`}
              >
                <n.icon className="size-4" />
                {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto pt-4 border-t border-border">
          <div className="px-2 pb-3 flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Theme</span>
            <ThemeToggle />
          </div>
          <div className="px-2 py-2 text-xs">
            <div className="truncate font-medium">{user.email}</div>
            <div className="text-muted-foreground">Owner: Daanish Wains</div>
          </div>
          <button
            onClick={signOut}
            className="w-full mt-2 flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
          >
            <LogOut className="size-4" /> Sign out
          </button>
        </div>
      </aside>

      <div className="flex-1 min-w-0">
        {/* Mobile top bar */}
        <header className="md:hidden glass border-b border-border px-4 py-3 flex items-center justify-between sticky top-0 z-30">
          <Link to="/dashboard" className="flex items-center gap-2">
            <Logo size={30} />
            <span className="font-semibold">MediaVault</span>
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button onClick={signOut} aria-label="Sign out" className="text-sm text-muted-foreground p-1">
              <LogOut className="size-4" />
            </button>
          </div>
        </header>
        {/* Mobile bottom nav */}
        <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 glass border-t border-border grid grid-cols-6 px-2 py-1.5">
          {navItems.map((n) => {
            const active = pathname === n.to;
            return (
              <Link
                key={n.to}
                to={n.to}
                className={`flex flex-col items-center gap-1 py-1.5 text-[10px] ${
                  active ? "text-primary" : "text-muted-foreground"
                }`}
              >
                <n.icon className="size-4" />
                {n.label}
              </Link>
            );
          })}
        </nav>

        <main className="p-4 md:p-8 pb-24 md:pb-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
