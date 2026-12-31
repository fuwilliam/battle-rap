"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { VolumeControl } from "./VolumeControl";

const links = [
  { href: "/ranking", label: "Ranking" },
  { href: "/visualize", label: "Visualize" },
  // static file, not a route -- see scripts/refresh-dbt-docs.sh
  { href: "/dbt-docs.html", label: "dbt Docs", external: true },
  { href: "https://github.com/fuwilliam/battle-rap", label: "Github", external: true },
  { href: "/about", label: "About" },
];

const NAV_LINK_CLASS =
  "rounded-md px-3 py-2 text-white/70 transition hover:bg-white/5 hover:text-white";

const MODES = [
  { href: "/", label: "Head-to-Head" },
  { href: "/bracket", label: "Bracket" },
];

function ModeToggle() {
  const pathname = usePathname();

  return (
    <div className="flex items-center gap-1 rounded-full border border-white/10 bg-white/5 p-1 text-sm">
      {MODES.map((m) => (
        <Link
          key={m.href}
          href={m.href}
          className={`whitespace-nowrap rounded-full px-3 py-1 font-medium transition ${
            pathname === m.href
              ? "bg-accent text-black"
              : "text-white/60 hover:text-white"
          }`}
        >
          {m.label}
        </Link>
      ))}
    </div>
  );
}

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  return links.map((l) => (
    <li key={l.href}>
      {l.external ? (
        // plain <a>, not Link: Link prefetches every href in the
        // viewport, and the navbar is always in view -- that would
        // pull the 2.5MB dbt docs bundle on every page load
        <a
          href={l.href}
          target="_blank"
          rel="noreferrer"
          onClick={onNavigate}
          className={NAV_LINK_CLASS}
        >
          {l.label}
        </a>
      ) : (
        <Link href={l.href} onClick={onNavigate} className={NAV_LINK_CLASS}>
          {l.label}
        </Link>
      )}
    </li>
  ));
}

// The full bar needs ~890px, so below `lg` the links and volume move into a
// menu and only the logo, mode toggle and menu button stay visible.
export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className="sticky top-0 z-20 border-b border-white/10 bg-black/80 backdrop-blur lg:bg-black/40">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3">
        <div className="flex items-center gap-3 sm:gap-4">
          <Link
            href="/"
            onClick={closeMenu}
            className="flex shrink-0 items-center gap-2 font-bold tracking-tight"
          >
            <Image
              src="/logo.png"
              alt="Battle Rap Logo"
              width={32}
              height={32}
              className="h-8 w-8"
            />
            <span className="hidden text-lg sm:inline">Battle Rap</span>
          </Link>
          <ModeToggle />
          {/* separates the mode toggle (navigation) from volume (playback
              control) so the two control clusters read as distinct groups
              instead of one long row of loose elements */}
          <div className="hidden h-6 w-px bg-white/10 lg:block" aria-hidden="true" />
          <div className="hidden lg:block">
            <VolumeControl />
          </div>
        </div>
        <ul className="hidden items-center gap-1 text-sm lg:flex">
          <NavLinks />
        </ul>
        <button
          type="button"
          onClick={() => setMenuOpen((o) => !o)}
          aria-expanded={menuOpen}
          aria-controls="nav-menu"
          aria-label="Menu"
          className="grid h-11 w-11 shrink-0 place-items-center rounded-md text-xl text-white/70 transition hover:bg-white/5 hover:text-white lg:hidden"
        >
          <span aria-hidden="true">{menuOpen ? "✕" : "☰"}</span>
        </button>
      </div>
      {menuOpen && (
        <div id="nav-menu" className="border-t border-white/10 px-4 py-3 lg:hidden">
          <ul className="flex flex-col text-base [&_a]:block">
            <NavLinks onNavigate={closeMenu} />
          </ul>
          <div className="px-3 py-3">
            <VolumeControl />
          </div>
        </div>
      )}
    </nav>
  );
}
