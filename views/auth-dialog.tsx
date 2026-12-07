"use client";

import { useEffect } from "react";
import AuthForm from "@/views/auth-form";
import type { AppUser } from "@/models/users";

export default function AuthDialog({ onSuccess, onClose, initialMode = "login", initialRole = "user" }: {
  onSuccess: (user: AppUser) => void;
  onClose: () => void;
  initialMode?: "login" | "signup";
  initialRole?: "user" | "coach";
}) {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [onClose]);

  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section className="auth-modal" role="dialog" aria-modal="true" aria-label="Masuk atau daftar">
      <div className="auth-modal-image"><span className="image-label">MOVE WITH PURPOSE</span><p>Lebih kuat.<br />Lebih kamu.</p></div>
      <AuthForm onSuccess={onSuccess} onClose={onClose} initialMode={initialMode} initialRole={initialRole} />
    </section>
  </div>;
}