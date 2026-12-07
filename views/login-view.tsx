"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import AuthForm from "@/views/auth-form";
import { getCurrentUser } from "@/controllers/auth-controller";
import { getCoachByEmail } from "@/models/coaches";
import type { AppUser } from "@/models/users";

export default function LoginView() {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const user = getCurrentUser();
      if (user) router.replace(user.role === "user" ? "/#coach" : user.role === "coach" && !getCoachByEmail(user.email) ? "/coach/setup" : "/dashboard");
      else setReady(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [router]);

  function onSuccess(user: AppUser) {
    router.push(user.role === "user" ? "/#coach" : user.role === "coach" && !getCoachByEmail(user.email) ? "/coach/setup" : "/dashboard");
  }

  return <main className="login-page"><Link className="brand login-brand" href="/"><span className="brand-mark">r</span><span>raga<span className="brand-dot">.</span></span></Link><div className="login-layout"><div className="login-poster"><div className="eyebrow"><span className="green-dot" /> YOUR NEXT CHAPTER STARTS HERE</div><h1>Gerak lebih.<br /><span>Jadi lebih.</span></h1><p>Coach personal terbaik di Batam, siap menemani progresmu.</p><div className="login-poster-foot"><span>MOVE WITH PURPOSE</span><span>01 — 03</span></div></div><section className="login-panel">{ready ? <AuthForm onSuccess={onSuccess} /> : <div className="login-loading">Menyiapkan akunmu…</div>}</section></div><footer className="login-footer"><span>© 2026 Raga. Personal coaching, made for Batam.</span><Link href="/">Kembali ke beranda ↗</Link></footer></main>;
}