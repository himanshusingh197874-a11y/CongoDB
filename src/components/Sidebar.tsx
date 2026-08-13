"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Search, Waypoints } from "lucide-react";
import { ENTITY_TYPES } from "@/lib/entityTypes";

const links = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/explorer", label: "Explorer", icon: Search },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 flex h-screen w-60 shrink-0 flex-col bg-slate-900">
      <div className="flex items-center gap-2.5 px-5 py-5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-600">
          <Waypoints className="h-4 w-4 text-white" />
        </div>
        <div>
          <p className="text-sm font-semibold leading-tight text-white">Eng Graph</p>
          <p className="text-xs leading-tight text-slate-400">Explorer</p>
        </div>
      </div>

      <nav className="mt-2 flex flex-col gap-1 px-3">
        {links.map((link) => {
          const active = pathname === link.href;
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                active ? "bg-slate-800 text-white" : "text-slate-400 hover:bg-slate-800/60 hover:text-slate-200"
              }`}
            >
              <Icon className={`h-4 w-4 ${active ? "text-violet-400" : "text-slate-500"}`} />
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-6 px-3">
        <p className="px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Browse</p>
        <nav className="mt-2 flex flex-col gap-1">
          {ENTITY_TYPES.map((entity) => {
            const Icon = entity.icon;
            return (
              <Link
                key={entity.key}
                href={`/explorer?type=${entity.key}`}
                className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-400 transition-colors hover:bg-slate-800/60 hover:text-slate-200"
              >
                <Icon className="h-4 w-4 text-slate-500" />
                {entity.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto px-5 py-4 text-xs text-slate-500">Backed by CognoDB</div>
    </aside>
  );
}
