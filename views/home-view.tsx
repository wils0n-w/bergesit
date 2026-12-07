"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createBooking, type BookingInput } from "@/controllers/booking-controller";
import { getCurrentUser, signOut } from "@/controllers/auth-controller";
import { getCoachByEmail, getCoaches, getSports, type Coach, type Sport } from "@/models/coaches";
import type { AppUser } from "@/models/users";
import SiteHeader from "@/views/site-header";
import AuthDialog from "@/views/auth-dialog";

type HomeViewProps = { coaches: Coach[]; sports: { name: Sport; icon: string; count: number }[]; totalCoaches: number };
const rupiah = (amount: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(amount);

function tomorrow() {
  const day = new Date(); day.setDate(day.getDate() + 1);
  return `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`;
}

export default function HomeView({ coaches, sports, totalCoaches }: HomeViewProps) {
  const router = useRouter();
  const [listedCoaches, setListedCoaches] = useState(coaches);
  const [listedSports, setListedSports] = useState(sports);
  const [sport, setSport] = useState<Sport>("Padel");
  const [selectedCoach, setSelectedCoach] = useState(coaches.find((coach) => coach.sport === "Padel")?.id ?? coaches[0]?.id ?? "");
  const [user, setUser] = useState<AppUser | null>(null);
  const [showAuth, setShowAuth] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const [authRole, setAuthRole] = useState<"user" | "coach">("user");
  const [pendingBooking, setPendingBooking] = useState(false);
  const [booking, setBooking] = useState<BookingInput>({ coachId: selectedCoach, date: "", time: "07:00", location: "Batam Centre", paymentMethod: "QRIS" });
  const [minDate, setMinDate] = useState("");
  const [locationChoice, setLocationChoice] = useState("Batam Centre");
  const [customLocation, setCustomLocation] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const visibleCoaches = useMemo(() => listedCoaches.filter((coach) => coach.sport === sport), [listedCoaches, sport]);
  const coachForBooking = listedCoaches.find((coach) => coach.id === selectedCoach);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setUser(getCurrentUser());
      setListedCoaches(getCoaches());
      setListedSports(getSports());
      const nextDay = tomorrow();
      setMinDate(nextDay);
      setBooking((current) => ({ ...current, date: nextDay }));
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  function selectSport(nextSport: Sport) {
    setSport(nextSport);
    const nextCoach = listedCoaches.find((coach) => coach.sport === nextSport);
    if (nextCoach) { setSelectedCoach(nextCoach.id); setBooking((current) => ({ ...current, coachId: nextCoach.id })); }
  }

  function placeBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setNotice("");
    if (user && user.role !== "user") { setError("Akun coach dan admin tidak dapat membuat booking."); return; }
    if (!user) { setPendingBooking(true); setAuthMode("login"); setAuthRole("user"); setShowAuth(true); return; }
    const result = createBooking(booking, user);
    if (result.order) setNotice(`Permintaan sesi ${result.order.id} terkirim. Coach akan segera mengonfirmasi.`);
    else setError(result.error ?? "Pesanan belum dapat dibuat.");
  }

  return <>
    <SiteHeader user={user} onSignIn={() => { setAuthMode("login"); setAuthRole("user"); setShowAuth(true); }} onCoachRegister={() => { setAuthMode("signup"); setAuthRole("coach"); setShowAuth(true); }} onSignOut={() => { signOut(); setUser(null); }} />
    <main>
      <section className="hero shell">
        <div className="hero-copy">
          <div className="eyebrow"><span className="green-dot" /> PRIVATE COACHING, MADE PERSONAL</div>
          <h1>Gerak lebih.<br /><span>Jadi lebih.</span></h1>
          <p className="hero-description">Pelatih personal terbaik di Batam, untuk tujuan yang sepenuhnya milikmu. Mulai dari langkah pertama.</p>
          <div className="hero-buttons"><Link className="button button-dark" href="/coaches">Temukan coach <span>↗</span></Link><a className="play-link" href="#benefit"><span className="play-icon">▶</span> Kenali Raga</a></div>
          <div className="hero-social"><div className="avatar-stack"><span>R</span><span>N</span><span>A</span><span>+</span></div><div><strong>1.200+</strong><small>momen progres dimulai</small></div><span className="hero-stars">★★★★★</span></div>
        </div>
        <div className="hero-visual">
          <div className="hero-photo" role="img" aria-label="Sesi latihan bersama personal coach" />
          <div className="photo-shade" />
          <div className="hero-photo-caption"><span>BATAM, INDONESIA</span><strong>Temukan ritmemu.</strong></div>
          <div className="floating-card coach-float"><span className="float-check">✓</span><span><strong>Coach yang tepat</strong><small>Tujuanmu, prioritas kami</small></span></div>
          <div className="floating-card session-float"><span className="float-spark">✳</span><span><strong>1-on-1, selalu</strong><small>Fokus penuh untukmu</small></span></div>
          <span className="hero-scribble">your pace, your place ↗</span>
        </div>
        <div className="hero-bottom-label"><span>01 — 03</span><span className="label-line" /><span>LET’S MOVE, BATAM</span></div>
      </section>

      <section className="trust-strip"><div className="shell trust-inner"><span>COACHING YANG TERASA LEBIH PERSONAL</span><div><b>✳</b> Dibuat untuk tujuanmu</div><div><b>⌖</b> Di mana saja di Batam</div><div><b>↗</b> Progres yang nyata</div></div></section>

      <section className="section shell" id="coach">
        <div className="section-heading"><div><div className="eyebrow"><span className="green-dot" /> TEMUKAN PARTNER LATIHANMU</div><h2>Coach yang pas.<br /><span>Progress yang terasa.</span></h2></div><p>Dari coba-coba sampai ke level berikutnya, ada coach yang siap bantu kamu sampai di sana.</p></div>
        <div className="sports-row" role="tablist" aria-label="Pilih olahraga">
          {listedSports.map((item) => <button key={item.name} role="tab" aria-selected={sport === item.name} className={`sport-pill ${sport === item.name ? "active" : ""}`} onClick={() => selectSport(item.name)} type="button"><span>{item.icon}</span>{item.name}<small>{item.count}</small></button>)}
          <span className="coach-count">{listedCoaches.length || totalCoaches} coach terkurasi di Batam</span>
        </div>
        <div className="coach-layout">
          <div className="coach-grid">
            {visibleCoaches.length ? visibleCoaches.map((coach) => <article className={`coach-card ${selectedCoach === coach.id ? "chosen" : ""}`} key={coach.id}>
              <div className="coach-image" style={{ backgroundImage: `url("${coach.image}")` }}>
                {coach.badge && <span className="coach-badge">✦ {coach.badge}</span>}
                <button className={`select-coach ${selectedCoach === coach.id ? "selected" : ""}`} onClick={() => { setSelectedCoach(coach.id); setBooking((current) => ({ ...current, coachId: coach.id })); }} type="button" aria-label={`Pilih ${coach.name}`}>{selectedCoach === coach.id ? "✓" : "+"}</button>
              </div>
              <div className="coach-details"><div className="coach-title"><div><h3>{coach.name}</h3><span>{coach.sport} coach</span></div><span className="rating">★ {coach.rating}</span></div>
                <p className="coach-specialty">{coach.specialty}</p><div className="coach-meta"><span>⌖ {coach.location}</span><span>{coach.experience} thn pengalaman</span></div>
                <div className="coach-price"><strong>{rupiah(coach.price)}<small> / sesi</small></strong><span>{coach.reviews} ulasan</span></div>
              </div>
            </article>) : <div className="empty-coaches">Coach {sport} baru segera hadir. Pilih kategori lain untuk mulai latihan.</div>}
          </div>
          <aside className="booking-card">
            <div className="booking-card-top"><span className="booking-icon">↗</span><span className="booking-label">LANGKAH PERTAMA</span></div>
            <h3>Atur sesi<br />pertamamu.</h3><p className="booking-intro">Pilih jadwal yang cocok. Coach pilihanmu akan segera menghubungi.</p>
            <form onSubmit={placeBooking} className="booking-form">
              <label>Coach pilihanmu<select value={selectedCoach} onChange={(event) => { setSelectedCoach(event.target.value); setBooking({ ...booking, coachId: event.target.value }); }} required>{listedCoaches.filter((coach) => coach.sport === sport).map((coach) => <option key={coach.id} value={coach.id}>{coach.name} · {coach.sport}</option>)}</select></label>
              <div className="booking-fields"><label>Tanggal<input type="date" min={minDate} value={booking.date} onChange={(event) => setBooking({ ...booking, date: event.target.value })} required /></label><label>Waktu<select value={booking.time} onChange={(event) => setBooking({ ...booking, time: event.target.value })}><option>07:00</option><option>08:30</option><option>10:00</option><option>14:00</option><option>16:30</option><option>18:00</option></select></label></div>
              <label>Lokasi di Batam<select value={locationChoice} onChange={(event) => { const choice = event.target.value; setLocationChoice(choice); setBooking({ ...booking, location: choice === "Lokasi pilihan saya" ? customLocation : choice }); }}><option>Batam Centre</option><option>Nagoya</option><option>Sukajadi</option><option>Harbour Bay</option><option>Bengkong</option><option>Batu Aji</option><option>Lokasi pilihan saya</option></select></label>
              {locationChoice === "Lokasi pilihan saya" && <label>Detail lokasi<input placeholder="Contoh: Komplek Orchid, Batam" value={customLocation} onChange={(event) => { setCustomLocation(event.target.value); setBooking({ ...booking, location: event.target.value }); }} required /></label>}
              {coachForBooking && <div className="booking-total"><span>Investasi per sesi</span><strong>{rupiah(coachForBooking.price)}</strong></div>}
              <fieldset className="booking-payment"><legend>Metode pembayaran</legend><button type="button" className={booking.paymentMethod === "QRIS" ? "active" : ""} onClick={() => setBooking({ ...booking, paymentMethod: "QRIS" })}>QRIS</button><button type="button" className={booking.paymentMethod === "Transfer Bank" ? "active" : ""} onClick={() => setBooking({ ...booking, paymentMethod: "Transfer Bank" })}>Transfer Bank</button><button type="button" className={booking.paymentMethod === "Kartu Debit/Kredit" ? "active" : ""} onClick={() => setBooking({ ...booking, paymentMethod: "Kartu Debit/Kredit" })}>Kartu</button></fieldset>
              {error && <p className="form-error" role="alert">{error}</p>}{notice && <p className="form-success" role="status">{notice} <Link href="/dashboard">Lihat pesanan →</Link></p>}
              <button className="button button-lime booking-submit" type="submit" disabled={Boolean(user && user.role !== "user")}>{user?.role === "coach" || user?.role === "admin" ? "Booking hanya untuk User" : user ? "Kirim permintaan sesi" : "Masuk untuk booking"}<span>↗</span></button>
              <p className="booking-note">Pembayaran diproses otomatis. Dana dikembalikan jika coach menolak.</p>
            </form>
          </aside>
        </div>
      </section>

      <section className="benefit-section" id="benefit"><div className="shell benefit-layout"><div className="benefit-image"><div className="benefit-photo" /><div className="benefit-sticker">YOUR<br />NEXT<br /><span>CHAPTER</span> ↗</div><div className="benefit-image-note">GOOD ENERGY<br />IS CONTAGIOUS.</div></div>
        <div className="benefit-copy"><div className="eyebrow"><span className="green-dot" /> BUKAN SEKADAR LATIHAN</div><h2>Karena setiap<br />progress punya<br /><span>ceritanya.</span></h2><p>Latihan yang baik bukan tentang jadi orang lain. Tapi punya seseorang yang percaya kamu bisa—bahkan sebelum kamu percaya.</p>
          <div className="benefit-list"><div><span>01</span><div><strong>Fokus penuh, untukmu</strong><p>Program personal sesuai level, ritme, dan targetmu.</p></div></div><div><span>02</span><div><strong>Tempatmu, pilihanmu</strong><p>Latihan di venue favorit atau lokasi yang paling nyaman.</p></div></div><div><span>03</span><div><strong>Progress, bukan tekanan</strong><p>Coach yang mendukung tiap langkah kecilmu.</p></div></div></div>
          <a className="button button-dark" href="/coaches">Cari coach pertamamu <span>↗</span></a>
        </div></div></section>

      <section className="testimonial-section shell" id="cerita"><div className="testimonial-heading"><div><div className="eyebrow"><span className="green-dot" /> DARI MEREKA, UNTUK KAMU</div><h2>Gerak kecil.<br /><span>Rasa besar.</span></h2></div><span className="testimonial-mark">“</span></div><div className="testimonial-card"><div className="quote-stars">★★★★★</div><blockquote>“Awalnya cuma mau coba padel. Sekarang tiap minggu jadi waktu favoritku. Rizky bikin belajar terasa gampang dan seru.”</blockquote><div className="quote-person"><span className="quote-avatar">AN</span><span><strong>Annisa N.</strong><small>Mulai dari nol · Padel</small></span><span className="quote-tag">BATAM CENTRE</span></div></div><div className="testimonial-foot"><span>01 / 04</span><div className="testimonial-dots"><i className="current" /><i /><i /><i /></div><span>REAL PEOPLE, REAL PROGRESS</span></div></section>

      <section className="final-cta"><div className="shell final-cta-inner"><div><div className="eyebrow"><span className="green-dot" /> WAKTUNYA MULAI</div><h2>Versi terbaikmu<br />nggak jauh.</h2></div><div><p>Satu sesi bisa jadi awal dari sesuatu yang besar. Pilih coach-mu hari ini.</p><Link className="button button-lime" href="/coaches">Mulai bergerak <span>↗</span></Link></div><span className="cta-spark">✳</span></div></section>
    </main>
    <footer className="site-footer"><div className="shell footer-inner"><Link className="brand footer-brand" href="/"><span className="brand-mark">r</span><span>raga<span className="brand-dot">.</span></span></Link><span>Personal coaching, made for Batam.</span><span>© 2026 Raga. Move with purpose.</span><a href="#top" onClick={(event) => { event.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Kembali ke atas ↑</a></div></footer>
    {showAuth && <AuthDialog initialMode={authMode} initialRole={authRole} onClose={() => { setShowAuth(false); setPendingBooking(false); }} onSuccess={(nextUser) => {
      setUser(nextUser); setShowAuth(false);
      if (nextUser.role === "coach" && !getCoachByEmail(nextUser.email)) {
        setPendingBooking(false);
        router.push("/coach/setup");
        return;
      }
      if (pendingBooking) {
        const result = createBooking(booking, nextUser);
        if (result.order) setNotice(`Permintaan sesi ${result.order.id} terkirim. Coach akan segera mengonfirmasi.`);
        else setError(result.error ?? "Pesanan belum dapat dibuat.");
        setPendingBooking(false);
      }
    }} />}
  </>;
}