"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { changeOrderStatus, completeOrderWithProof, listOrdersFor } from "@/controllers/order-controller";
import { getCurrentUser, signOut } from "@/controllers/auth-controller";
import { getCoachByEmail } from "@/models/coaches";
import AdminDashboardView from "@/views/admin-dashboard-view";
import type { CoachingOrder, OrderStatus } from "@/models/orders";
import type { AppUser } from "@/models/users";
import SiteHeader from "@/views/site-header";

const rupiah = (amount: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(amount);
const statuses: OrderStatus[] = ["Menunggu", "Dikonfirmasi", "Selesai", "Dibatalkan"];
const dateLabel = (date: string) => new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric" }).format(new Date(`${date}T00:00:00`));

async function compressProofImage(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("Pilih file gambar untuk bukti sesi.");
  if (file.size > 10 * 1024 * 1024) throw new Error("Ukuran foto maksimal 10 MB.");
  const image = await createImageBitmap(file);
  const scale = Math.min(1, 1280 / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Foto tidak dapat diproses di browser ini.");
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();

  let blob: Blob | null = null;
  for (const quality of [0.82, 0.72, 0.62, 0.52]) {
    blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
    if (blob && blob.size <= 650 * 1024) break;
  }
  if (!blob || blob.size > 650 * 1024) throw new Error("Foto masih terlalu besar setelah dikompres. Pilih foto yang lebih kecil.");
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("Foto gagal dibaca."));
    reader.onerror = () => reject(new Error("Foto gagal dibaca."));
    reader.readAsDataURL(blob);
  });
}

export default function DashboardView() {
  const router = useRouter();
  const [user, setUser] = useState<AppUser | null>(null);
  const [orders, setOrders] = useState<CoachingOrder[]>([]);
  const [filter, setFilter] = useState("Semua");
  const [proofOrderId, setProofOrderId] = useState<string | null>(null);
  const [proofImage, setProofImage] = useState("");
  const [proofError, setProofError] = useState("");
  const [proofBusy, setProofBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback((activeUser: AppUser) => setOrders(listOrdersFor(activeUser)), []);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const activeUser = getCurrentUser();
      if (!activeUser) { router.replace("/login"); return; }
      if (activeUser.role === "coach" && !getCoachByEmail(activeUser.email)) { router.replace("/coach/setup"); return; }
      setUser(activeUser); refresh(activeUser); setLoading(false);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [refresh, router]);

  function updateStatus(id: string, status: OrderStatus) {
    if (!user) return;
    if (user.role === "coach" && status === "Selesai") {
      setProofOrderId(id);
      setProofImage("");
      setProofError("");
      return;
    }
    const result = changeOrderStatus(user, id, status);
    if (result.order) refresh(user);
  }

  async function selectProofImage(file?: File) {
    setProofImage("");
    setProofError("");
    if (!file) return;
    try {
      setProofImage(await compressProofImage(file));
    } catch (error) {
      setProofError(error instanceof Error ? error.message : "Foto tidak dapat digunakan.");
    }
  }

  function submitCompletionProof(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user || !proofOrderId || !proofImage) {
      setProofError("Pilih foto bukti sesi terlebih dahulu.");
      return;
    }
    setProofBusy(true);
    const result = completeOrderWithProof(user, proofOrderId, proofImage);
    setProofBusy(false);
    if (result.order) {
      refresh(user);
      setProofOrderId(null);
      setProofImage("");
      setProofError("");
    } else setProofError(result.error ?? "Bukti gagal disimpan.");
  }

  if (loading) return <main className="dashboard shell"><div className="orders-empty">Memuat dashboard…</div></main>;
  if (user?.role === "admin") return <AdminDashboardView user={user} onSignOut={() => { signOut(); router.push("/"); }} />;

  const filteredOrders = filter === "Semua" ? orders : orders.filter((order) => order.status === filter);

  return <>
    <SiteHeader user={user} onSignIn={() => router.push("/login")} onSignOut={() => { signOut(); setUser(null); router.push("/"); }} dashboard />
    <main className="dashboard shell">
      <div className="dashboard-welcome"><div><div className="eyebrow"><span className="green-dot" /> {user?.role === "coach" ? "RUANG COACH RAGA" : "RUANG PROGRESMU"}</div><h1>{user?.role === "coach" ? <>Halo, Coach {user.name.split(" ")[0]}<span> ✳</span></> : <>Halo, {user?.name.split(" ")[0]}<span> ✳</span></>}</h1><p>{user?.role === "coach" ? "Kelola permintaan sesi dan status latihanmu." : "Semua sesi coaching-mu, tersusun rapi di satu tempat."}</p></div><Link className="button button-dark" href="/coaches">Cari coach <span>↗</span></Link></div>
      {user?.role === "coach" && <div className="coach-notifications"><div><span>✦</span><strong>Notifikasi sesi</strong></div>{orders.filter((order) => order.coachNotified).length ? orders.filter((order) => order.coachNotified).map((order) => <article key={order.id}><strong>Sesi baru · {order.date} pukul {order.time}</strong><small>{order.userName} · {order.location} · Pembayaran otomatis berhasil</small></article>) : <p>Belum ada sesi baru dengan pembayaran berhasil.</p>}</div>}
      <div className="member-note"><span>✦</span><div><strong>{user?.role === "coach" ? "Kelola sesi dengan responsif." : "Setiap sesi adalah langkah maju."}</strong><p>{user?.role === "coach" ? "Konfirmasi atau perbarui pesanan pelanggan yang ditujukan kepadamu." : "Pesananmu akan muncul di sini setelah dikonfirmasi."}</p></div><span className="member-count">{orders.length} sesi</span></div>
      <section className="orders-section"><div className="orders-heading"><div><div className="eyebrow"><span className="green-dot" /> {user?.role === "coach" ? "PESANAN COACH" : "RIWAYAT SESI"}</div><h2>{user?.role === "coach" ? "Sesi yang ditujukan kepadamu" : "Sesi coaching-mu"}<span className="orders-total">{orders.length}</span></h2></div><label className="filter-select"><span>Filter</span><select value={filter} onChange={(event) => setFilter(event.target.value)}><option>Semua</option>{statuses.map((status) => <option key={status}>{status}</option>)}</select></label></div>
        {filteredOrders.length ? <div className="orders-table-wrap"><table className="orders-table"><thead><tr><th>PELANGGAN</th><th>PELATIH & OLAHRAGA</th><th>JADWAL</th><th>LOKASI</th><th>NILAI</th><th>STATUS</th><th>PEMBAYARAN</th><th>BUKTI</th></tr></thead><tbody>{filteredOrders.map((order) => <tr key={order.id}><td><strong>{user?.role === "coach" ? order.userName : order.id}</strong><small>{user?.role === "coach" ? order.userEmail : `Dibuat ${dateLabel(order.createdAt.slice(0, 10))}`}</small></td><td><strong>{order.coachName}</strong><small>{order.sport}</small></td><td><strong>{dateLabel(order.date)}</strong><small>{order.time} WIB</small></td><td><strong>{order.location}</strong><small>Batam, Indonesia</small></td><td><strong>{rupiah(order.price)}</strong></td><td>{user?.role === "coach" ? <select aria-label={`Ubah status pesanan ${order.id}`} className={`status-select status-${order.status.toLowerCase()}`} value={order.status} onChange={(event) => updateStatus(order.id, event.target.value as OrderStatus)}>{statuses.map((status) => <option key={status}>{status}</option>)}</select> : <span className={`status-badge status-${order.status.toLowerCase()}`}><i />{order.status}</span>}</td><td>{order.paymentStatus === "Dikembalikan" ? "Dikembalikan" : "Sudah dibayar"}</td><td>{order.completionProof ? <a className="order-proof-link" href={order.completionProof} target="_blank" rel="noreferrer">Lihat foto</a> : <span className="order-proof-missing">—</span>}</td></tr>)}</tbody></table></div> : <div className="orders-empty"><span className="empty-mark">✳</span><h3>Belum ada sesi.</h3><p>Pesananmu akan tampil di halaman ini.</p><Link className="button button-dark" href="/coaches">Temukan coach</Link></div>}
      </section>
    </main>
    {user?.role === "coach" && proofOrderId && <div className="proof-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) { setProofOrderId(null); setProofImage(""); setProofError(""); } }}>
      <section className="proof-modal" role="dialog" aria-modal="true" aria-labelledby="proof-modal-title">
        <button className="proof-modal-close" type="button" aria-label="Tutup" onClick={() => { setProofOrderId(null); setProofImage(""); setProofError(""); }}>×</button>
        <div className="eyebrow"><span className="green-dot" /> SELESAIKAN SESI</div>
        <h2 id="proof-modal-title">Tambahkan bukti sesi.</h2>
        <p>Unggah foto sesi yang telah selesai. Status akan berubah menjadi Selesai setelah bukti tersimpan.</p>
        <form className="proof-upload-form" onSubmit={submitCompletionProof}>
          <label className="proof-file-picker">Pilih foto bukti<input type="file" accept="image/*" onChange={(event) => void selectProofImage(event.target.files?.[0])} /><small>Gambar hingga 10 MB. Foto akan dikompres sebelum disimpan.</small></label>
          {proofImage && <Image className="proof-preview" src={proofImage} alt="Pratinjau bukti sesi" width={720} height={480} unoptimized />}
          {proofError && <p className="form-error proof-error" role="alert">{proofError}</p>}
          <div className="proof-modal-actions"><button className="button button-dark" type="submit" disabled={!proofImage || proofBusy}>{proofBusy ? "Menyimpan…" : "Simpan bukti & tandai selesai"}<span>↗</span></button><button className="proof-cancel" type="button" onClick={() => { setProofOrderId(null); setProofImage(""); setProofError(""); }}>Batal</button></div>
        </form>
      </section>
    </div>}
  </>;
}