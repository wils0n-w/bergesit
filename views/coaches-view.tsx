"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AuthDialog from "@/views/auth-dialog";
import SiteHeader from "@/views/site-header";
import { getCurrentUser, signOut } from "@/controllers/auth-controller";
import type { AppUser } from "@/models/users";
import { getCoachByEmail, getCoaches, getSports, type Coach, type Sport } from "@/models/coaches";

const rupiah = (amount: number) => new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
}).format(amount);

type CoachesViewProps = {
  coaches: Coach[];
  sports: { name: Sport; icon: string; count: number }[];
};

type SortOption = "recommended" | "rating" | "reviews" | "price-low";

export default function CoachesView({ coaches, sports }: CoachesViewProps) {
  const router = useRouter();
  const [listedCoaches, setListedCoaches] = useState(coaches);
  const [listedSports, setListedSports] = useState(sports);
  const [user, setUser] = useState<AppUser | null>(null);
  const [showAuth, setShowAuth] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const [authRole, setAuthRole] = useState<"user" | "coach">("user");
  const [search, setSearch] = useState("");
  const [sport, setSport] = useState<Sport | "Semua">("Semua");
  const [location, setLocation] = useState("Semua lokasi");
  const [sort, setSort] = useState<SortOption>("recommended");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setUser(getCurrentUser());
      setListedCoaches(getCoaches());
      setListedSports(getSports());
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const locations = useMemo(() => ["Semua lokasi", ...Array.from(new Set(listedCoaches.map((coach) => coach.location)))], [listedCoaches]);

  const visibleCoaches = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = listedCoaches.filter((coach) => {
      const matchesSearch = !query || [coach.name, coach.sport, coach.specialty, coach.location]
        .some((value) => value.toLowerCase().includes(query));
      const matchesSport = sport === "Semua" || coach.sport === sport;
      const matchesLocation = location === "Semua lokasi" || coach.location === location;
      return matchesSearch && matchesSport && matchesLocation;
    });

    return [...filtered].sort((a, b) => {
      if (sort === "rating") return b.rating - a.rating;
      if (sort === "reviews") return b.reviews - a.reviews;
      if (sort === "price-low") return a.price - b.price;
      return Number(Boolean(b.badge)) - Number(Boolean(a.badge)) || b.rating - a.rating;
    });
  }, [listedCoaches, location, search, sort, sport]);

  function startBooking() {
    router.push("/#coach");
  }

  return <>
    <SiteHeader user={user} onSignIn={() => { setAuthMode("login"); setAuthRole("user"); setShowAuth(true); }} onCoachRegister={() => { setAuthMode("signup"); setAuthRole("coach"); setShowAuth(true); }} onSignOut={() => { signOut(); setUser(null); }} />
    <main className="coaches-page">
      <section className="coaches-hero shell">
        <div>
          <div className="eyebrow"><span className="green-dot" /> TEMUKAN PARTNER LATIHANMU</div>
          <h1>Coach terbaik,<br /><span>sesuai ritmemu.</span></h1>
        </div>
        <p>Bandingkan pengalaman, spesialisasi, lokasi, dan ulasan untuk menemukan coach yang paling cocok dengan tujuanmu.</p>
      </section>

      <section className="coach-search-section shell" aria-label="Cari dan filter coach">
        <div className="coach-search-bar">
          <label><span>⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari nama, olahraga, atau lokasi" aria-label="Cari coach" /></label>
          <select value={location} onChange={(event) => setLocation(event.target.value)} aria-label="Filter lokasi">
            {locations.map((item) => <option key={item}>{item}</option>)}
          </select>
          <button type="button" onClick={() => document.getElementById("coach-results")?.scrollIntoView({ behavior: "smooth" })}>Cari coach <span>↗</span></button>
        </div>

        <div className="coach-category-row" role="tablist" aria-label="Kategori olahraga">
          <button type="button" role="tab" aria-selected={sport === "Semua"} className={sport === "Semua" ? "active" : ""} onClick={() => setSport("Semua")}>Semua <small>{listedCoaches.length}</small></button>
          {listedSports.map((item) => <button type="button" role="tab" aria-selected={sport === item.name} className={sport === item.name ? "active" : ""} key={item.name} onClick={() => setSport(item.name)}><span>{item.icon}</span>{item.name}<small>{item.count}</small></button>)}
        </div>
      </section>

      <section className="coach-catalog shell" id="coach-results">
        <div className="coach-catalog-heading">
          <div><span>{visibleCoaches.length} coach tersedia</span><h2>{sport === "Semua" ? "Pilihan coach" : `Coach ${sport}`}</h2></div>
          <label>Urutkan<select value={sort} onChange={(event) => setSort(event.target.value as SortOption)}><option value="recommended">Rekomendasi</option><option value="rating">Rating tertinggi</option><option value="reviews">Paling banyak ulasan</option><option value="price-low">Harga terendah</option></select></label>
        </div>

        {visibleCoaches.length ? <div className="coach-catalog-grid">
          {visibleCoaches.map((coach) => <article className="catalog-coach-card" key={coach.id}>
            <div className="catalog-coach-image" style={{ backgroundImage: `url("${coach.image}")` }}>
              {coach.badge && <span className="coach-badge">✦ {coach.badge}</span>}
              <button type="button" className="catalog-favorite" aria-label={`Simpan ${coach.name}`}><span>♡</span></button>
            </div>
            <div className="catalog-coach-body">
              <div className="catalog-coach-title"><div><h3>{coach.name}</h3><p>{coach.sport} coach</p></div><span className="catalog-rating"><b>★</b>{coach.rating.toFixed(2)}<small>({coach.reviews})</small></span></div>
              <p className="catalog-specialty">{coach.specialty}</p>
              <div className="catalog-meta"><span>⌖ {coach.location}</span><span>• {coach.experience} tahun pengalaman</span></div>
              <div className="catalog-coach-footer"><div><span>Mulai dari</span><strong>{rupiah(coach.price)}<small>/sesi</small></strong></div><button type="button" onClick={startBooking}>Pilih coach <span>↗</span></button></div>
            </div>
          </article>)}
        </div> : <div className="coach-catalog-empty"><span>⌕</span><h3>Coach tidak ditemukan</h3><p>Coba ubah kata pencarian, kategori, atau lokasi.</p><button type="button" onClick={() => { setSearch(""); setSport("Semua"); setLocation("Semua lokasi"); }}>Reset filter</button></div>}
      </section>

      <section className="coach-catalog-cta"><div className="shell"><div><div className="eyebrow"><span className="green-dot" /> PILIHANMU, MULAIANNMU</div><h2>Siap bergerak?</h2></div><p>Satu coach yang tepat bisa mengubah cara kamu berlatih.</p><Link className="button button-lime" href="/#coach">Mulai booking <span>↗</span></Link></div></section>
    </main>

    <footer className="site-footer"><div className="shell footer-inner"><Link className="brand footer-brand" href="/"><span className="brand-mark">r</span><span>raga<span className="brand-dot">.</span></span></Link><span>Personal coaching, made for Batam.</span><span>© 2026 Raga. Move with purpose.</span><Link href="/">Kembali ke beranda ↑</Link></div></footer>
    {showAuth && <AuthDialog initialMode={authMode} initialRole={authRole} onClose={() => setShowAuth(false)} onSuccess={(nextUser) => {
      setUser(nextUser);
      setShowAuth(false);
      if (nextUser.role === "coach" && !getCoachByEmail(nextUser.email)) router.push("/coach/setup");
    }} />}
  </>;
}
