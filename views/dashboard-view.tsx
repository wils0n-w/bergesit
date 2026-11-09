"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { changeOrderStatus, listOrdersFor } from "@/controllers/order-controller";
import { getCurrentUser, signOut } from "@/controllers/auth-controller";
import type { CoachingOrder, OrderStatus } from "@/models/orders";
import type { AppUser } from "@/models/users";
import SiteHeader from "@/views/site-header";

const rupiah = (amount: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(amount);
const statuses: OrderStatus[] = ["Menunggu", "Dikonfirmasi", "Selesai", "Dibatalkan"];
const dateLabel = (date: string) => new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric" }).format(new Date(`${date}T00:00:00`));

export default function DashboardView() {
  const router = useRouter();
  const [user, setUser] = useState<AppUser | null>(null);
  const [orders, setOrders] = useState<CoachingOrder[]>([]);
  const [filter, setFilter] = useState("Semua");
  const [loading, setLoading] = useState(true);
  const [todayLabel, setTodayLabel] = useState("");

  const refresh = useCallback((activeUser: AppUser) => setOrders(listOrdersFor(activeUser)), []);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const activeUser = getCurrentUser();
      if (!activeUser) { router.replace("/login"); return; }
      setTodayLabel(new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short" }).format(new Date()));
      setUser(activeUser); refresh(activeUser); setLoading(false);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [refresh, router]);

  const filteredOrders = useMemo(() => filter === "Semua" ? orders : orders.filter((order) => order.status === filter), [filter, orders]);
  const pending = orders.filter((order) => order.status === "Menunggu").length;
  const revenue = orders.filter((order) => order.status !== "Dibatalkan").reduce((total, order) => total + order.price, 0);

  function updateStatus(id: string, status: OrderStatus) {
    if (!user) return;
    const result = changeOrderStatus(user, id, status);
    if (result.order) refresh(user);
  }

  return <>
    <SiteHeader user={user} onSignIn={() => router.push("/login")} onSignOut={() => { signOut(); setUser(null); router.push("/"); }} dashboard />
    <main className="dashboard shell">
      <div className="dashboard-welcome"><div><div className="eyebrow"><span className="green-dot" /> {user?.role === "admin" ? "RUANG KENDALI RAGA" : "RUANG PROGRESMU"}</div><h1>{user?.role === "admin" ? <>Dashboard <span>admin.</span></> : <>Halo, {user?.name.split(" ")[0] ?? "teman"}<span> ✳</span></>}</h1><p>{user?.role === "admin" ? "Pantau permintaan sesi dan bantu setiap progres dimulai." : "Semua sesi coaching-mu, tersusun rapi di satu tempat."}</p></div><Link className="button button-dark" href="/#coach">+ Buat booking <span>↗</span></Link></div>
      {user?.role === "admin" && <div className="dashboard-stats"><article><span>TOTAL PESANAN</span><strong>{orders.length.toString().padStart(2, "0")}</strong><small>Semua permintaan sesi</small></article><article><span>PERLU DITINDAKLANJUTI</span><strong>{pending.toString().padStart(2, "0")}</strong><small>Menunggu konfirmasi coach</small></article><article><span>NILAI BOOKING AKTIF</span><strong>{rupiah(revenue)}</strong><small>Di luar pesanan dibatalkan</small></article><article className="stat-highlight"><span>HARI INI</span><strong>{todayLabel}</strong><small>Batam, Indonesia <span>⌖</span></small></article></div>}
      {user?.role !== "admin" && <div className="member-note"><span>✦</span><div><strong>Setiap sesi adalah langkah maju.</strong><p>Pesananmu akan muncul di sini dan statusnya diperbarui setelah dikonfirmasi.</p></div><span className="member-count">{orders.length} sesi</span></div>}
      <section className="orders-section"><div className="orders-heading"><div><div className="eyebrow"><span className="green-dot" /> {user?.role === "admin" ? "MANAJEMEN PESANAN" : "RIWAYAT SESI"}</div><h2>{user?.role === "admin" ? "Semua pesanan" : "Sesi coaching-mu"}<span className="orders-total">{orders.length}</span></h2></div><label className="filter-select"><span>Filter</span><select value={filter} onChange={(event) => setFilter(event.target.value)}><option>Semua</option>{statuses.map((status) => <option key={status}>{status}</option>)}</select></label></div>
        {loading ? <div className="orders-empty">Memuat pesanan…</div> : filteredOrders.length ? <div className="orders-table-wrap"><table className="orders-table"><thead><tr><th>PELANGGAN</th><th>PELATIH & OLAHRAGA</th><th>JADWAL</th><th>LOKASI</th><th>NILAI</th><th>STATUS</th></tr></thead><tbody>{filteredOrders.map((order) => <tr key={order.id}><td><strong>{user?.role === "admin" ? order.userName : order.id}</strong><small>{user?.role === "admin" ? order.userEmail : `Dibuat ${dateLabel(order.createdAt.slice(0, 10))}`}</small></td><td><strong>{order.coachName}</strong><small>{order.sport} · Personal coaching</small></td><td><strong>{dateLabel(order.date)}</strong><small>{order.time} WIB</small></td><td><strong>{order.location}</strong><small>Batam, Indonesia</small></td><td><strong>{rupiah(order.price)}</strong><small>per sesi</small></td><td>{user?.role === "admin" ? <select aria-label={`Ubah status pesanan ${order.id}`} className={`status-select status-${order.status.toLowerCase()}`} value={order.status} onChange={(event) => updateStatus(order.id, event.target.value as OrderStatus)}>{statuses.map((status) => <option key={status}>{status}</option>)}</select> : <span className={`status-badge status-${order.status.toLowerCase()}`}><i />{order.status}</span>}</td></tr>)}</tbody></table></div> : <div className="orders-empty"><span className="empty-mark">✳</span><h3>{filter === "Semua" ? "Belum ada sesi, belum ada cerita." : `Tidak ada pesanan ${filter.toLowerCase()}.`}</h3><p>{filter === "Semua" ? "Yuk pilih coach dan tentukan sesi pertamamu." : "Coba pilih filter status yang lain."}</p>{filter === "Semua" && <Link className="button button-dark" href="/#coach">Temukan coach <span>↗</span></Link>}</div>}
      </section>
      <div className="dashboard-help"><span>Butuh bantuan mengatur sesi?</span><a href="mailto:halo@raga.id">Hubungi tim Raga ↗</a></div>
    </main>
    <footer className="site-footer"><div className="shell footer-inner"><Link className="brand footer-brand" href="/"><span className="brand-mark">r</span><span>raga<span className="brand-dot">.</span></span></Link><span>Personal coaching, made for Batam.</span><span>© 2026 Raga. Move with purpose.</span><Link href="/">Kembali ke beranda ↑</Link></div></footer>
  </>;
}