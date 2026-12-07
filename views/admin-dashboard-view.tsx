"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { getCoaches, getSports, type Coach, type Sport } from "@/models/coaches";
import { createAccountAsAdmin, deleteCoachAsAdmin, updateCoachAsAdmin } from "@/controllers/admin-controller";
import { readOrders, deleteOrder, type CoachingOrder, type OrderStatus } from "@/models/orders";
import { readRegisteredUsersForAdmin, removeRegisteredUser, type StoredUser } from "@/models/users";
import { readSettings, writeSettings, type AppSettings } from "@/models/settings";
import type { AppUser } from "@/models/users";

const rupiah = (amount: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(amount);
const statuses: OrderStatus[] = ["Menunggu", "Dikonfirmasi", "Selesai", "Dibatalkan"];

type AdminTab = "overview" | "orders" | "coaches" | "users" | "settings";

export default function AdminDashboardView({ user, onSignOut }: { user: AppUser; onSignOut: () => void }) {
  const [tab, setTab] = useState<AdminTab>("overview");
  const [orders, setOrders] = useState<CoachingOrder[]>(() => readOrders());
  const [users, setUsers] = useState<StoredUser[]>(() => readRegisteredUsersForAdmin());
  const [coachProfiles, setCoachProfiles] = useState(() => getCoaches());
  const [accountFormRole, setAccountFormRole] = useState<"user" | "coach" | null>(null);
  const [editingCoach, setEditingCoach] = useState<Coach | null>(null);
  const [settings, setSettings] = useState<AppSettings>(() => readSettings());
  const [orderFilter, setOrderFilter] = useState("Semua");
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();
    return orders.filter((order) => {
      const matchesStatus = orderFilter === "Semua" || order.status === orderFilter;
      const matchesSearch = !query || `${order.id} ${order.userName} ${order.coachName} ${order.location}`.toLowerCase().includes(query);
      return matchesStatus && matchesSearch;
    });
  }, [orderFilter, orders, search]);

  const filteredCoaches = useMemo(() => {
    const query = search.trim().toLowerCase();
    return coachProfiles.filter((coach) => !query || `${coach.name} ${coach.sport} ${coach.location}`.toLowerCase().includes(query));
  }, [coachProfiles, search]);

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();
    const demoUsers: StoredUser[] = [
      { name: "Admin Raga", email: "admin@gmail.com", role: "admin", password: "" },
      ...getCoaches().map((coach) => ({ name: coach.name, email: coach.accountEmail, role: "coach" as const, password: "" })),
      { name: "Demo User", email: "user@gmail.com", role: "user", password: "" },
      ...users,
    ];
    return demoUsers.filter((item, index, list) => list.findIndex((entry) => entry.email === item.email) === index)
      .filter((item) => !query || `${item.name} ${item.email} ${item.role}`.toLowerCase().includes(query));
  }, [search, users]);

  const revenue = orders.filter((order) => order.status !== "Dibatalkan").reduce((total, order) => total + order.price, 0);
  const pending = orders.filter((order) => order.status === "Menunggu").length;
  const completed = orders.filter((order) => order.status === "Selesai").length;

  function refreshOrders() { setOrders(readOrders()); }

  function updateStatus(order: CoachingOrder, status: OrderStatus) {
    const next = orders.map((item) => item.id === order.id ? { ...item, status } : item);
    setOrders(next);
    localStorage.setItem("raga.orders.v1", JSON.stringify(next));
  }

  function removeOrder(id: string) {
    if (!window.confirm("Hapus pesanan ini?")) return;
    deleteOrder(id); refreshOrders(); setNotice("Pesanan berhasil dihapus.");
  }

  function removeUser(email: string) {
    if (!window.confirm(`Hapus akun ${email}?`)) return;
    removeRegisteredUser(email); setUsers(readRegisteredUsersForAdmin()); setNotice("Akun berhasil dihapus.");
  }

  function createAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!accountFormRole) return;
    const form = new FormData(event.currentTarget);
    const result = createAccountAsAdmin(user, {
      name: String(form.get("name") ?? ""),
      email: String(form.get("email") ?? ""),
      password: String(form.get("password") ?? ""),
      role: accountFormRole,
      sport: String(form.get("sport") ?? "") as Sport,
      specialty: String(form.get("specialty") ?? ""),
      experience: Number(form.get("experience")),
      price: Number(form.get("price")),
      location: String(form.get("location") ?? ""),
    });
    if (result.error) { setNotice(result.error); return; }
    setUsers(readRegisteredUsersForAdmin());
    setCoachProfiles(getCoaches());
    setAccountFormRole(null);
    setNotice(accountFormRole === "coach" ? "Akun dan profil coach berhasil dibuat." : "Akun user berhasil dibuat.");
  }

  function updateCoach(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingCoach) return;
    const form = new FormData(event.currentTarget);
    const result = updateCoachAsAdmin(user, editingCoach.id, {
      name: String(form.get("name") ?? ""),
      sport: String(form.get("sport") ?? "") as Sport,
      specialty: String(form.get("specialty") ?? ""),
      experience: Number(form.get("experience")),
      price: Number(form.get("price")),
      location: String(form.get("location") ?? ""),
      image: String(form.get("image") ?? ""),
    });
    if (result.error) { setNotice(result.error); return; }
    setCoachProfiles(getCoaches());
    setEditingCoach(null);
    setNotice("Profil coach berhasil diperbarui.");
  }

  function removeCoach(coach: Coach) {
    if (!window.confirm(`Hapus profil ${coach.name} dan akun coach terkait?`)) return;
    const result = deleteCoachAsAdmin(user, coach.id);
    if (result.error) { setNotice(result.error); return; }
    setCoachProfiles(getCoaches());
    setUsers(readRegisteredUsersForAdmin());
    setNotice(`Profil ${coach.name} dan akun terkait berhasil dihapus.`);
  }

  return <>
    <header className="admin-topbar"><Link className="brand" href="/"><span className="brand-mark">r</span><span>raga<span className="brand-dot">.</span></span></Link><div className="admin-topbar-actions"><span className="admin-live"><i /> Sistem aktif</span><button type="button" onClick={onSignOut}>Keluar</button></div></header>
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-profile"><span>{user.name.slice(0, 1)}</span><div><strong>{user.name}</strong><small>Administrator</small></div></div>
        <nav aria-label="Menu admin">{[
          ["overview", "▦", "Ringkasan"], ["orders", "↗", "Pesanan"], ["coaches", "◎", "Coach"], ["users", "♙", "Pengguna"], ["settings", "⚙", "Pengaturan"]
        ].map(([key, icon, label]) => <button type="button" key={key} className={tab === key ? "active" : ""} onClick={() => { setTab(key as AdminTab); setSearch(""); }}><span>{icon}</span>{label}{key === "orders" && pending > 0 && <small>{pending}</small>}</button>)}</nav>
        <Link className="admin-view-site" href="/">Lihat situs <span>↗</span></Link>
      </aside>

      <main className="admin-main">
        {notice && <div className="admin-notice" role="status">{notice}<button type="button" onClick={() => setNotice("")} aria-label="Tutup">×</button></div>}
        {editingCoach && <form className="admin-panel admin-create-form" onSubmit={updateCoach}>
          <div className="admin-panel-heading"><div><span>EDIT PROFIL</span><h2>{editingCoach.name}</h2></div><button type="button" onClick={() => setEditingCoach(null)}>Batal</button></div>
          <div className="admin-create-fields">
            <label>Nama publik<input name="name" defaultValue={editingCoach.name} minLength={2} required /></label>
            <label>Akun terhubung<input value={editingCoach.accountEmail} readOnly /></label>
            <label>Olahraga<select name="sport" defaultValue={editingCoach.sport} required>{getSports().map((item) => <option key={item.name} value={item.name}>{item.name}</option>)}</select></label>
            <label>Spesialisasi<input name="specialty" defaultValue={editingCoach.specialty} minLength={3} maxLength={100} required /></label>
            <label>Pengalaman (tahun)<input name="experience" type="number" min="0" max="60" defaultValue={editingCoach.experience} required /></label>
            <label>Tarif per sesi (IDR)<input name="price" type="number" min="1000" max="100000000" defaultValue={editingCoach.price} required /></label>
            <label>Lokasi<input name="location" defaultValue={editingCoach.location} minLength={2} maxLength={80} required /></label>
            <label>Foto profil URL<input name="image" type="url" defaultValue={editingCoach.image} required /></label>
          </div>
          <button className="admin-primary" type="submit">Simpan perubahan profil</button>
        </form>}
        {accountFormRole && <form className="admin-panel admin-create-form" onSubmit={createAccount}>
          <div className="admin-panel-heading"><div><span>AKUN BARU</span><h2>{accountFormRole === "coach" ? "Buat akun dan profil coach" : "Buat akun user"}</h2></div><button type="button" onClick={() => setAccountFormRole(null)}>Batal</button></div>
          <div className="admin-create-fields">
            <label>Nama lengkap<input name="name" required minLength={2} /></label>
            <label>Email<input name="email" type="email" required /></label>
            <label>Kata sandi<input name="password" type="password" required minLength={6} /></label>
            {accountFormRole === "coach" && <>
              <label>Olahraga<select name="sport" required>{getSports().map((item) => <option key={item.name} value={item.name}>{item.name}</option>)}</select></label>
              <label>Spesialisasi<input name="specialty" placeholder="Contoh: Teknik dasar · Pemula" required /></label>
              <label>Pengalaman (tahun)<input name="experience" type="number" min="1" required /></label>
              <label>Tarif per sesi (IDR)<input name="price" type="number" min="1" required /></label>
              <label>Lokasi<input name="location" placeholder="Contoh: Batam Centre" required /></label>
            </>}
          </div>
          <button className="admin-primary" type="submit">Buat {accountFormRole === "coach" ? "akun coach" : "akun user"}</button>
        </form>}

        {tab === "overview" && <>
          <div className="admin-heading"><div><span>CONTROL CENTER</span><h1>Ringkasan <em>bisnis</em></h1><p>Pantau pesanan, pendapatan, dan pertumbuhan marketplace.</p></div><div className="admin-heading-date">{new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date())}</div></div>
          <div className="admin-stat-grid"><article><span>TOTAL PESANAN</span><strong>{orders.length}</strong><small>{pending} menunggu tindak lanjut</small></article><article><span>SESI SELESAI</span><strong>{completed}</strong><small>{orders.length ? Math.round(completed / orders.length * 100) : 0}% tingkat penyelesaian</small></article><article><span>PENDAPATAN AKTIF</span><strong>{rupiah(revenue)}</strong><small>Belum termasuk pesanan dibatalkan</small></article><article className="lime"><span>COACH TERDAFTAR</span><strong>{coachProfiles.length}</strong><small>{getSports().length} kategori olahraga</small></article></div>
          <div className="admin-overview-grid"><section className="admin-panel"><div className="admin-panel-heading"><div><span>AKTIVITAS TERBARU</span><h2>Pesanan terbaru</h2></div><button type="button" onClick={() => setTab("orders")}>Lihat semua →</button></div>{orders.length ? <div className="admin-order-list">{orders.slice(0, 5).map((order) => <article key={order.id}><span className="admin-order-icon">↗</span><div><strong>{order.userName}</strong><small>{order.coachName} · {order.sport}</small></div><div><strong>{rupiah(order.price)}</strong><small>{order.status}</small></div></article>)}</div> : <div className="admin-empty">Belum ada pesanan.</div>}</section><section className="admin-panel"><div className="admin-panel-heading"><div><span>PERFORMA</span><h2>Status pesanan</h2></div></div><div className="admin-status-chart">{statuses.map((status) => { const count = orders.filter((order) => order.status === status).length; const percent = orders.length ? count / orders.length * 100 : 0; return <div key={status}><div><span>{status}</span><strong>{count}</strong></div><span className="chart-track"><i style={{ width: `${percent}%` }} /></span></div>; })}</div></section></div>
        </>}

        {tab === "orders" && <><div className="admin-heading compact"><div><span>MANAJEMEN</span><h1>Pesanan</h1><p>Lihat, cari, dan perbarui semua pemesanan sesi.</p></div></div><section className="admin-panel"><div className="admin-toolbar"><label>⌕ <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari pesanan, pelanggan, atau coach" /></label><select value={orderFilter} onChange={(event) => setOrderFilter(event.target.value)}><option>Semua</option>{statuses.map((status) => <option key={status}>{status}</option>)}</select></div><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>ID / Pelanggan</th><th>Coach</th><th>Jadwal</th><th>Lokasi</th><th>Nilai</th><th>Pembayaran</th><th>Status</th><th /></tr></thead><tbody>{filteredOrders.map((order) => <tr key={order.id}><td><strong>{order.id}</strong><small>{order.userName}</small></td><td><strong>{order.coachName}</strong><small>{order.sport}</small></td><td><strong>{order.date}</strong><small>{order.time}</small></td><td>{order.location}</td><td>{rupiah(order.price)}</td><td><strong>{order.paymentMethod}</strong><small>{order.paymentStatus}</small></td><td><select className={`admin-status status-${order.status.toLowerCase()}`} value={order.status} onChange={(event) => updateStatus(order, event.target.value as OrderStatus)}>{statuses.map((status) => <option key={status}>{status}</option>)}</select></td><td><button className="admin-delete" type="button" onClick={() => removeOrder(order.id)}>Hapus</button></td></tr>)}</tbody></table>{!filteredOrders.length && <div className="admin-empty">Tidak ada pesanan yang cocok.</div>}</div></section></>}

        {tab === "coaches" && <><div className="admin-heading compact"><div><span>DIRECTORY</span><h1>Daftar Coach</h1><p>Kelola profil, kategori olahraga, lokasi, dan tarif coach.</p></div><button className="admin-primary" type="button" onClick={() => { setNotice(""); setEditingCoach(null); setAccountFormRole("coach"); }}>+ Tambah coach</button></div><section className="admin-panel"><div className="admin-toolbar"><label>⌕ <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari nama, olahraga, atau lokasi" /></label><span>{filteredCoaches.length} coach</span></div><div className="admin-coach-grid">{filteredCoaches.map((coach) => <article key={coach.id}><Image src={coach.image} alt={coach.name} width={600} height={300} sizes="(max-width: 680px) 100vw, 33vw" unoptimized /><div><div className="admin-coach-name"><div><h3>{coach.name}</h3><small>{coach.sport} · {coach.location}</small></div><span>★ {coach.rating}</span></div><p>{coach.specialty}</p><footer><strong>{rupiah(coach.price)}<small>/sesi</small></strong><div className="admin-coach-actions"><button type="button" onClick={() => { setAccountFormRole(null); setEditingCoach(coach); setNotice(""); }}>Edit</button><button className="admin-coach-remove" type="button" onClick={() => removeCoach(coach)}>Hapus</button></div></footer></div></article>)}</div>{!filteredCoaches.length && <div className="admin-empty">Belum ada profil coach yang cocok.</div>}</section></>}

        {tab === "users" && <><div className="admin-heading compact"><div><span>AUDIENCE</span><h1>Pengguna</h1><p>Kelola akun User dan Coach.</p></div><button className="admin-primary" type="button" onClick={() => { setNotice(""); setAccountFormRole("user"); }}>+ Tambah user</button></div><section className="admin-panel"><div className="admin-toolbar"><label>⌕ <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari nama atau email" /></label><span>{filteredUsers.length} akun</span></div><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Nama</th><th>Email</th><th>Role</th><th>Status</th><th /></tr></thead><tbody>{filteredUsers.map((item) => <tr key={item.email}><td><strong>{item.name}</strong></td><td>{item.email}</td><td><span className={`admin-role role-${item.role}`}>{item.role}</span></td><td><span className="admin-status-active"><i />Aktif</span></td><td>{item.role !== "admin" && <button className="admin-delete" type="button" onClick={() => removeUser(item.email)}>Hapus</button>}</td></tr>)}</tbody></table></div></section></>}

        {tab === "settings" && <><div className="admin-heading compact"><div><span>SYSTEM</span><h1>Pengaturan</h1><p>Konfigurasi identitas marketplace dan kebijakan booking.</p></div></div><section className="admin-settings-grid"><form className="admin-panel admin-settings-form" onSubmit={(event) => { event.preventDefault(); const form = new FormData(event.currentTarget); const next: AppSettings = { siteName: String(form.get("siteName")), supportEmail: String(form.get("supportEmail")), phone: String(form.get("phone")), currency: "IDR", bookingEnabled: settings.bookingEnabled, maintenanceMode: settings.maintenanceMode, requireCoachApproval: settings.requireCoachApproval }; writeSettings(next); setSettings(next); setNotice("Pengaturan berhasil disimpan."); }}><div className="admin-panel-heading"><div><span>UMUM</span><h2>Informasi situs</h2></div></div><label>Nama marketplace<input name="siteName" defaultValue={settings.siteName} required /></label><label>Email dukungan<input name="supportEmail" type="email" defaultValue={settings.supportEmail} required /></label><label>Nomor telepon<input name="phone" defaultValue={settings.phone} required /></label><label>Mata uang<select value="IDR" disabled><option value="IDR">IDR — Rupiah Indonesia</option></select></label><button className="admin-primary" type="submit">Simpan perubahan</button></form><section className="admin-panel admin-settings-form"><div className="admin-panel-heading"><div><span>OPERASI</span><h2>Aturan marketplace</h2></div></div>{[
          ["bookingEnabled", "Booking aktif", "Izinkan pelanggan membuat permintaan sesi."], ["maintenanceMode", "Mode pemeliharaan", "Nonaktifkan pemesanan selama pembaruan."], ["requireCoachApproval", "Persetujuan coach", "Pesanan harus dikonfirmasi coach sebelum berlanjut."]
        ].map(([key, title, description]) => { const settingKey = key as keyof AppSettings; return <label className="admin-toggle-row" key={key}><span><strong>{title}</strong><small>{description}</small></span><input type="checkbox" checked={Boolean(settings[settingKey])} onChange={(event) => { const next = { ...settings, [settingKey]: event.target.checked }; writeSettings(next); setSettings(next); setNotice("Pengaturan berhasil diperbarui."); }} /><i /></label>; })}</section></section></>}
      </main>
    </div>
  </>;
}
