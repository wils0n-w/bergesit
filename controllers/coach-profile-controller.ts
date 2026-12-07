import { getCoachByEmail, isSport, saveCoach, coaches as seededCoaches, type Coach } from "@/models/coaches";
import type { AppUser } from "@/models/users";

export type CoachProfileInput = {
  sport: string;
  specialty: string;
  experience: number;
  price: number;
  location: string;
  image?: string;
};

export function createCoachProfile(user: AppUser, input: CoachProfileInput): { coach?: Coach; error?: string } {
  if (user.role !== "coach") return { error: "Halaman ini hanya untuk akun Coach." };
  if (getCoachByEmail(user.email)) return { error: "Profil coach untuk akun ini sudah tersedia." };
  if (!isSport(input.sport)) return { error: "Pilih kategori olahraga yang tersedia." };

  const specialty = input.specialty.trim();
  const location = input.location.trim();
  if (specialty.length < 3 || specialty.length > 100) return { error: "Spesialisasi harus berisi 3–100 karakter." };
  if (!Number.isInteger(input.experience) || input.experience < 0 || input.experience > 60) return { error: "Pengalaman harus antara 0–60 tahun." };
  if (!Number.isFinite(input.price) || input.price < 1000 || input.price > 100000000) return { error: "Tarif sesi harus antara Rp1.000 dan Rp100.000.000." };
  if (location.length < 2 || location.length > 80) return { error: "Lokasi harus berisi 2–80 karakter." };

  let image = seededCoaches[0].image;
  if (input.image?.trim()) {
    try {
      const url = new URL(input.image.trim());
      if (url.protocol !== "https:" && url.protocol !== "http:") return { error: "Foto profil harus menggunakan URL HTTP atau HTTPS." };
      image = url.toString();
    } catch {
      return { error: "Masukkan URL foto profil yang valid." };
    }
  }

  const coach: Coach = {
    id: `coach-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    name: user.name,
    accountEmail: user.email.trim().toLowerCase(),
    sport: input.sport,
    specialty,
    experience: input.experience,
    rating: 5,
    reviews: 0,
    price: Math.round(input.price),
    location,
    image,
    initials: user.name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase(),
  };

  saveCoach(coach);
  return { coach };
}