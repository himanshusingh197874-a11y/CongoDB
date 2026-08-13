"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { LayoutDashboard, Search, Waypoints, type LucideIcon } from "lucide-react";
import { ENTITY_TYPES } from "@/lib/entityTypes";

const TOP_LINKS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/explorer", label: "Explorer", icon: Search },
];

// maps a detail-page path prefix back to the entity kind it belongs to, so
// e.g. /developers/dev-1 still highlights "Developers" under Browse
const DETAIL_PREFIX_TO_KIND: Record<string, string> = {
  "/developers": "developers",
  "/projects": "projects",
  "/impact": "technologies",
  "/issues": "issues",
};

function activeEntityKind(pathname: string, typeParam: string | null): string | null {
  if (pathname === "/explorer") return typeParam;
  const prefix = Object.keys(DETAIL_PREFIX_TO_KIND).find((p) => pathname.startsWith(p));
  return prefix ? DETAIL_PREFIX_TO_KIND[prefix] : null;
}

function NavLink({
  href,
  label,
  icon: Icon,
  active,
  emphasized = true,
}: {
  href: string;
  label: string;
  icon: LucideIcon;
  active: boolean;
  emphasized?: boolean;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900 ${
        emphasized ? "font-medium" : ""
      } ${active ? "bg-slate-800 text-white" : "text-slate-400 hover:bg-slate-800/60 hover:text-slate-200"}`}
    >
      {active && <span className="absolute -left-3 top-0 h-full w-1 rounded-r-full bg-violet-500" />}
      <Icon className={`h-4 w-4 ${active ? "text-violet-400" : "text-slate-500"}`} />
      {label}
    </Link>
  );
}

function NavSection({ pathname, activeKind }: { pathname: string; activeKind: string | null }) {
  return (
    <>
      <nav className="mt-2 flex flex-col gap-1 px-3">
        {TOP_LINKS.map((link) => (
          <NavLink key={link.href} href={link.href} label={link.label} icon={link.icon} active={pathname === link.href} />
        ))}
      </nav>

      <div className="mt-6 px-3">
        <p className="px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Browse</p>
        <nav className="mt-2 flex flex-col gap-1">
          {ENTITY_TYPES.map((entity) => (
            <NavLink
              key={entity.key}
              href={`/explorer?type=${entity.key}`}
              label={entity.label}
              icon={entity.icon}
              active={activeKind === entity.key}
              emphasized={false}
            />
          ))}
        </nav>
      </div>
    </>
  );
}

// isolates the useSearchParams() read behind a Suspense boundary, as required
// for routes that would otherwise be statically prerendered (e.g. "/")
function SidebarNav({ pathname }: { pathname: string }) {
  const searchParams = useSearchParams();
  return <NavSection pathname={pathname} activeKind={activeEntityKind(pathname, searchParams.get("type"))} />;
}

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 flex h-screen w-60 shrink-0 flex-col bg-slate-900">
      <div className="flex items-center gap-2.5 px-5 py-5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-600">
          <Waypoints className="h-4 w-4 text-white" />
        </div>
        <div>
          <p className="font-heading text-sm font-semibold leading-tight text-white">Eng Graph</p>
          <p className="text-xs leading-tight text-slate-400">Explorer</p>
        </div>
      </div>

      {/* fallback omits the search-param-only "/explorer?type=" match, which is
          all that's unknown before the Suspense boundary resolves client-side */}
      <Suspense fallback={<NavSection pathname={pathname} activeKind={activeEntityKind(pathname, null)} />}>
        <SidebarNav pathname={pathname} />
      </Suspense>

      <div className="mt-auto px-5 py-4 text-xs text-slate-500">Backed by CognoDB</div>
    </aside>
  );
}
