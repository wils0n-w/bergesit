"use client";

import AuthForm from "@/views/auth-form";
import type { AppUser } from "@/models/users";

export default function AuthDialog({ onSuccess, onClose }: { onSuccess: (user: AppUser) => void; onClose: () => void }) {
  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section className="auth-modal" role="dialog" aria-modal="true" aria-label="Masuk atau daftar">
      <div className="auth-modal-image"><span className="image-label">MOVE WITH PURPOSE</span><p>Lebih kuat.<br />Lebih kamu.</p></div>
      <AuthForm onSuccess={onSuccess} onClose={onClose} />
    </section>
  </div>;
}