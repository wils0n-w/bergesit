"use client";

import Link from "next/link";
import type { AppUser } from "@/models/users";

type SiteHeaderProps = {
  user: AppUser | null;
  onSignIn: () => void;
  onSignOut?: () => void;
  dashboard?: boolean;
};

export default function SiteHeader({ user, onSignIn, onSignOut, dashboard = false }: SiteHeaderProps) {
  return (
    <header className="site-header">
      <Link className="brand" href="/" aria-label="Raga home">
        <span className="brand-mark">r</span><span>raga<span className="brand-dot">.</span></span>
      </Link>
      {!dashboard && <nav className="main-nav" aria-label="Navigasi utama">
        <a href="#coach">Cari coach</a><a href="#benefit">Kenapa Raga</a><a href="#cerita">Cerita mereka</a>
      </nav>}
      <div className="header-actions">
        {user ? <>
          <Link className="header-user" href="/dashboard"><span className="avatar-small">{user.name.slice(0, 1).toUpperCase()}</span><span>{user.role === "admin" ? "Dashboard" : user.name.split(" ")[0]}</span></Link>
          <button className="text-button header-logout" onClick={onSignOut} type="button">Keluar</button>
        </> : <button className="text-button" onClick={onSignIn} type="button">Masuk</button>}
        <a className="button button-dark header-cta" href={dashboard ? "/#coach" : "#coach"}>{dashboard ? "Cari coach" : "Mulai latihan"}<span>↗</span></a>
      </div>
    </header>
  );
}