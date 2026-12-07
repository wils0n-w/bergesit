"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createCoachProfile } from "@/controllers/coach-profile-controller";
import { getCurrentUser, signOut } from "@/controllers/auth-controller";
import { getCoachByEmail, getSports } from "@/models/coaches";
import type { AppUser } from "@/models/users";

export default function CoachSetupView() {
  const router = useRouter();
  const [user, setUser] = useState<AppUser | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [savedCoachName, setSavedCoachName] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const activeUser = getCurrentUser();
      if (!activeUser) {
        router.replace("/login");
        return;
      }
      if (activeUser.role !== "coach") {
        router.replace(activeUser.role === "admin" ? "/dashboard" : "/");
        return;
      }
      if (getCoachByEmail(activeUser.email)) {
        router.replace("/dashboard");
        return;
      }
      setUser(activeUser);
      setReady(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [router]);

  function submitProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!user) return;

    const form = new FormData(event.currentTarget);
    const result = createCoachProfile(user, {
      sport: String(form.get("sport") ?? ""),
      specialty: String(form.get("specialty") ?? ""),
      experience: Number(form.get("experience")),
      price: Number(form.get("price")),
      location: String(form.get("location") ?? ""),
      image: imageUrl,
    });
    if (result.error) {
      setError(result.error);
      return;
    }
    setSavedCoachName(result.coach?.name ?? user.name);
  }

  if (!ready || !user) return <main className="coach-setup-loading">Menyiapkan profil coach…</main>;

  return <main className="coach-setup-page">
    <header className="coach-setup-header">
      <Link className="brand" href="/"><span className="brand-mark">r</span><span>raga<span className="brand-dot">.</span></span></Link>
      <div className="coach-setup-account"><span>{user.name}</span><button type="button" onClick={() => { signOut(); router.replace("/"); }}>Keluar</button></div>
    </header>

    {savedCoachName ? <section className="coach-setup-success">
      <span className="coach-setup-success-icon">✓</span>
      <div className="eyebrow"><span className="green-dot" /> PROFIL SIAP</div>
      <h1>Selamat datang,<br /><em>{savedCoachName}.</em></h1>
      <p>Profil coach-mu sudah tersimpan dan kini tampil di daftar coach Raga.</p>
      <div className="coach-setup-success-actions"><Link className="button button-lime" href="/coaches">Lihat daftar coach <span>↗</span></Link><Link className="coach-setup-secondary" href="/dashboard">Buka dashboard</Link></div>
    </section> : <div className="coach-setup-layout">
      <aside className="coach-setup-intro">
        <div className="eyebrow"><span className="green-dot" /> LANGKAH 02 — PROFIL COACH</div>
        <h1>Ceritakan<br />cara kamu<br /><em>melatih.</em></h1>
        <p>Lengkapi profil agar calon murid tahu keahlianmu, lokasi latihan, dan tarif sesi sebelum memilih coach.</p>
        <div className="coach-setup-progress"><span><i /></span><small>Profil dasar <b>2 / 2</b></small></div>
        <div className="coach-setup-profile-preview">
          <span className="coach-setup-avatar">{user.name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase()}</span>
          <div><strong>{user.name}</strong><small>{user.email}</small></div>
        </div>
      </aside>

      <section className="coach-setup-form-card">
        <div className="coach-setup-form-heading"><span>PROFIL PUBLIK</span><h2>Mulai dari yang paling penting.</h2><p>Informasi ini akan tampil di katalog coach dan bisa dilihat calon murid.</p></div>
        <form className="coach-setup-form" onSubmit={submitProfile}>
          <label>Kategori olahraga<select name="sport" defaultValue="" required><option value="" disabled>Pilih olahraga yang kamu ajarkan</option>{getSports().map((sport) => <option value={sport.name} key={sport.name}>{sport.name}</option>)}</select></label>
          <label>Keahlian dan spesialisasi<input name="specialty" minLength={3} maxLength={100} placeholder="Contoh: Teknik dasar · Pemula · Footwork" required /><small>Tulis keahlian yang paling menggambarkan sesi latihanmu.</small></label>
          <div className="coach-setup-fields-row"><label>Pengalaman melatih (tahun)<input name="experience" type="number" min="0" max="60" defaultValue="1" required /></label><label>Tarif per sesi (IDR)<input name="price" type="number" min="1000" max="100000000" step="1000" placeholder="250000" required /></label></div>
          <label>Lokasi latihan<input name="location" minLength={2} maxLength={80} placeholder="Contoh: Batam Centre" required /><small>Area atau venue tempat kamu biasa melatih.</small></label>
          <label>Foto profil <span className="coach-setup-optional">Opsional</span><input type="url" value={imageUrl} onChange={(event) => setImageUrl(event.target.value)} placeholder="https://..." /><small>Masukkan tautan foto publik. Jika dikosongkan, kami gunakan foto default.</small></label>
          {error && <p className="form-error coach-setup-error" role="alert">{error}</p>}
          <button className="button button-dark coach-setup-submit" type="submit">Simpan profil & tampilkan <span>↗</span></button>
          <p className="coach-setup-privacy">Dengan menyimpan, profil publikmu akan terlihat di katalog coach Raga.</p>
        </form>
      </section>
    </div>}
  </main>;
}
