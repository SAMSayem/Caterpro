
"use client";

import Link from "next/link";
import { useState } from "react";
import { authClient } from "@/lib/auth";
import {
  ArrowUpRight,
  Menu,
  X,
  UtensilsCrossed,
} from "lucide-react";

const links = [
  ["Home", "/"],
  ["Catering Services", "/packages"],
  ["Our story", "/about"],
  ["Contact", "/contact"],
];

export function SiteNav() {
  const [open, setOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const { data: session } = authClient.useSession();
  const user = session?.user as ({ name: string; role?: string; image?: string } | undefined);
  const dashboardPath = user?.role === "admin" ? "/dashboard/admin" : user?.role === "manager" ? "/dashboard/manager" : "/dashboard/customer";

  return (
    <header className="nav-wrap">
      <nav className="nav glass">
        <Link href="/" className="brand">
          <span className="brand-mark">
            <UtensilsCrossed size={19} />
          </span>
          <span>
            CATER<span className="brand-light">PRO</span>
            <small>EXTRAORDINARY GATHERINGS</small>
          </span>
        </Link>

        <div className="nav-links">
          {links.map(([t, h]) => (
            <Link key={h} href={h}>
              {t}
            </Link>
          ))}
        </div>

        <div className="nav-actions">
          {user ? (
            <div className="nav-account">
              <button className="nav-login nav-profile nav-profile-trigger" aria-expanded={profileOpen} aria-haspopup="menu" onClick={() => setProfileOpen(value => !value)}>
                {user.image ? <img src={user.image} alt="" /> : <span className="nav-avatar">{user.name?.[0] || 'C'}</span>}
                <span>{user.name}</span><span className="nav-chevron">⌄</span>
              </button>
              {profileOpen && <div className="nav-account-menu" role="menu">
                <Link href={dashboardPath} role="menuitem" onClick={() => setProfileOpen(false)}>Dashboard</Link>
                {user.role !== "admin" && <Link href={`${dashboardPath}/profile`} role="menuitem" onClick={() => setProfileOpen(false)}>Profile settings</Link>}
                <button role="menuitem" onClick={async () => { setProfileOpen(false); await authClient.signOut(); window.location.href = "/"; }}>Logout</button>
              </div>}
            </div>
          ) : (
            <>
              <Link className="nav-login" href="/login">Login</Link>
              <Link className="nav-login" href="/register">Register</Link>
            </>
          )}

          <Link
            className="button button-gold nav-cta"
            href="/packages"
          >
            Explore menus <ArrowUpRight size={15} />
          </Link>
        </div>

        <button
          className="mobile-toggle"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
        >
          {open ? <X /> : <Menu />}
        </button>
      </nav>

      {open && (
        <div className="mobile-menu glass">
          {links.map(([t, h]) => (
            <Link
              onClick={() => setOpen(false)}
              key={h}
              href={h}
            >
              {t}
            </Link>
          ))}

          {user ? (
            <>
              <Link href={dashboardPath} onClick={() => setOpen(false)}>Dashboard · {user.name}</Link>
              {user.role !== "admin" && <Link href={`${dashboardPath}/profile`} onClick={() => setOpen(false)}>Profile settings</Link>}
              <button className="nav-login" onClick={async () => { await authClient.signOut(); window.location.href = "/"; }}>Logout</button>
            </>
          ) : (
            <>
              <Link href="/login" onClick={() => setOpen(false)}>Login</Link>
              <Link href="/register" onClick={() => setOpen(false)}>Register</Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}
