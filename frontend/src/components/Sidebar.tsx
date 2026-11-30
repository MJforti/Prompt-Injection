"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  Database,
  FlaskConical,
  GitCompareArrows,
  History,
  LayoutDashboard,
  ShieldCheck,
} from "lucide-react";

const NAVIGATION = [
  { href: "/dashboard", label: "Overview",            icon: LayoutDashboard },
  { href: "/run",       label: "Run Experiment",      icon: FlaskConical    },
  { href: "/dataset",   label: "Test Dataset",        icon: Database        },
  { href: "/comparison",label: "Strategy Comparison", icon: GitCompareArrows},
  { href: "/analytics", label: "Analytics",           icon: BarChart3       },
  { href: "/history",   label: "Experiment History",  icon: History         },
  { href: "/docs",      label: "Documentation",       icon: BookOpen        },
];

export function Sidebar() {
  const pathname = usePathname();
  const isActive = (href: string) =>
    href === "/dashboard"
      ? pathname === "/dashboard"
      : pathname.startsWith(href) || (href === "/history" && pathname.startsWith("/experiment"));

  return (
    <aside
      className="lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:shrink-0 lg:flex-col backdrop-blur-xl border-r"
      style={{
        background: 'rgba(255,255,255,0.18)',
        borderColor: 'rgba(255,255,255,0.35)',
      }}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5 lg:py-6 border-b" style={{ borderColor: 'rgba(255,255,255,0.25)' }}>
        <div
          className="flex h-9 w-9 items-center justify-center rounded-xl"
          style={{ background: '#ff7a2f' }}
        >
          <ShieldCheck className="h-5 w-5 text-white" aria-hidden />
        </div>
        <div>
          <div className="text-sm font-bold tracking-tight text-slate-800">ContextShield</div>
          <div className="text-[10px] leading-tight text-slate-400">Prompt Injection Testing</div>
        </div>
      </div>

      {/* Nav */}
      <nav
        className="flex gap-1 overflow-x-auto px-3 py-3 lg:flex-1 lg:flex-col lg:overflow-visible"
        aria-label="Main"
      >
        {NAVIGATION.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            aria-current={isActive(href) ? "page" : undefined}
            className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 ${
              isActive(href)
                ? "text-white shadow-sm"
                : "text-slate-600 hover:text-slate-800 hover:bg-black/5"
            }`}
            style={isActive(href) ? { background: '#ff7a2f' } : {}}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden />
            {label}
          </Link>
        ))}
      </nav>

      {/* Footer */}
      <div
        className="hidden border-t px-5 py-4 text-[10px] leading-relaxed text-slate-400 lg:block"
        style={{ borderColor: 'rgba(255,255,255,0.25)' }}
      >
        Prompt Engineering · SCSE4041
        <br />
        Bennett University
      </div>
    </aside>
  );
}
