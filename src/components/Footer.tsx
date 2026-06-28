import { Github, FileText, Shield, BookOpen, Mail } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Logo } from "@/components/Logo";

export function Footer() {
  return (
    <footer className="border-t border-border mt-24">
      <div className="max-w-7xl mx-auto px-6 py-12 grid md:grid-cols-4 gap-8">
        <div>
          <Link to="/" className="flex items-center gap-2.5">
            <Logo size={38} />
            <div>
              <div className="font-semibold">MediaVault AI</div>
              <div className="text-xs text-muted-foreground">Universal Media Downloader</div>
            </div>
          </Link>
          <p className="text-sm text-muted-foreground mt-4 max-w-xs">
            Fast, secure, and modern. Download media from anywhere — owned and built by Daanish Wains.
          </p>
        </div>
        <FooterCol title="Product" items={[{ label: "Downloader", to: "/downloader" }, { label: "Dashboard", to: "/dashboard" }, { label: "History", to: "/history" }]} />
        <FooterCol title="Resources" items={[{ label: "Documentation", href: "#", icon: BookOpen }, { label: "Privacy", href: "#", icon: Shield }, { label: "Terms", href: "#", icon: FileText }]} />
        <FooterCol title="Contact" items={[{ label: "daanishwains@gmail.com", href: "mailto:daanishwains@gmail.com", icon: Mail }, { label: "GitHub", href: "#", icon: Github }]} />
      </div>
      <div className="border-t border-border bg-muted/30">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col md:flex-row items-center justify-center gap-2 text-sm">
          <Mail className="size-4 text-primary" />
          <span className="text-muted-foreground">For any information, inquiries or business — contact</span>
          <a href="mailto:daanishwains@gmail.com" className="font-semibold text-primary hover:underline">daanishwains@gmail.com</a>
        </div>
      </div>
      <div className="border-t border-border">
        <div className="max-w-7xl mx-auto px-6 py-5 flex flex-col md:flex-row items-center justify-between gap-2 text-xs text-muted-foreground">
          <div>© {new Date().getFullYear()} MediaVault AI · Owner: <span className="text-foreground font-medium">Daanish Wains</span></div>
          <div>Built with TanStack Start · Designed by Daanish Wains</div>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, items }: { title: string; items: Array<{ label: string; to?: string; href?: string; icon?: React.ComponentType<{ className?: string }> }> }) {
  return (
    <div>
      <div className="text-sm font-semibold mb-3">{title}</div>
      <ul className="space-y-2 text-sm text-muted-foreground">
        {items.map((it) => (
          <li key={it.label}>
            {it.to ? (
              <Link to={it.to} className="hover:text-foreground transition-colors flex items-center gap-2">
                {it.icon && <it.icon className="size-3.5" />}
                {it.label}
              </Link>
            ) : (
              <a href={it.href} className="hover:text-foreground transition-colors flex items-center gap-2">
                {it.icon && <it.icon className="size-3.5" />}
                {it.label}
              </a>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
