"use client";

import { useState, type FormEvent } from "react";
import { signIn, signUp } from "@/controllers/auth-controller";
import type { AppUser } from "@/models/users";

export default function AuthForm({ onSuccess, onClose, initialMode = "login", initialRole = "user" }: {
  onSuccess: (user: AppUser) => void;
  onClose?: () => void;
  initialMode?: "login" | "signup";
  initialRole?: "user" | "coach";
}) {
  const [mode, setMode] = useState<"login" | "signup">(initialMode);
  const [selectedRole, setSelectedRole] = useState<"user" | "coach">(initialRole);
  const [error, setError] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const result = mode === "login"
      ? signIn(String(form.get("email") ?? ""), String(form.get("password") ?? ""), selectedRole)
      : signUp(String(form.get("name") ?? ""), String(form.get("email") ?? ""), String(form.get("password") ?? ""), selectedRole);
    if (result.user) onSuccess(result.user);
    else setError(result.error ?? "Terjadi kendala. Coba lagi.");
  }

  return <div className="auth-form-wrap">
    {onClose && <button className="modal-close" onClick={onClose} type="button" aria-label="Tutup">×</button>}
    <div className="auth-kicker"><span className="green-dot" /> {mode === "login" ? "SENANG MELIHATMU LAGI" : "MULAI PERJALANANMU"}</div>
    <h2>{mode === "login" ? <>Latihan lebih baik,<br />mulai dari sini.</> : <>Satu langkah kecil,<br />versi terbaikmu.</>}</h2>
    <p className="auth-subtitle">{mode === "login" ? "Pilih jenis akun lalu masuk untuk melanjutkan." : "Pilih jenis akun dan buat akun gratis."}</p>

    <fieldset className="auth-role-picker">
      <legend>Pilih jenis akun</legend>
      <button type="button" className={selectedRole === "user" ? "active" : ""} aria-pressed={selectedRole === "user"} onClick={() => { setSelectedRole("user"); setError(""); }}><span>◎</span><span><strong>User</strong><small>Temukan dan booking coach</small></span></button>
      <button type="button" className={selectedRole === "coach" ? "active" : ""} aria-pressed={selectedRole === "coach"} onClick={() => { setSelectedRole("coach"); setError(""); }}><span>✦</span><span><strong>Coach</strong><small>Kelola sesi dan pesanan</small></span></button>
    </fieldset>

    <form className="auth-form" onSubmit={submit}>
      {mode === "signup" && <label>Nama lengkap<input autoComplete="name" name="name" placeholder="Nama kamu" required /></label>}
      <label>Email<input autoComplete="email" name="email" type="email" placeholder="nama@email.com" required /></label>
      <label>Kata sandi<input autoComplete={mode === "login" ? "current-password" : "new-password"} name="password" type="password" placeholder="Minimal 6 karakter" minLength={6} required /></label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="button button-lime auth-submit" type="submit">{mode === "login" ? `Masuk sebagai ${selectedRole === "user" ? "User" : "Coach"}` : `Daftar sebagai ${selectedRole === "user" ? "User" : "Coach"}`}<span>↗</span></button>
    </form>
    <p className="auth-switch">{mode === "login" ? "Belum punya akun?" : "Sudah punya akun?"} <button type="button" onClick={() => { setError(""); setMode(mode === "login" ? "signup" : "login"); }}>{mode === "login" ? "Daftar gratis" : "Masuk"}</button></p>
    {mode === "login" && <div className="demo-login"><strong>Jelajahi demo</strong>{selectedRole === "coach" ? <span>Coach: coach@gmail.com · password</span> : <><span>User: user@gmail.com · password</span><span>Admin: admin@gmail.com · password</span></>}</div>}
  </div>;
}