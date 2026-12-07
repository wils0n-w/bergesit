import { coaches as seededCoaches, deleteCoachById, getCoachById, isSport, saveCoach, type Coach, type Sport } from "@/models/coaches";
import { createUserByAdmin, removeRegisteredUser, type AppUser, type UserRole } from "@/models/users";

export type AdminAccountInput = {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  sport?: Sport;
  specialty?: string;
  experience?: number;
  price?: number;
  location?: string;
};

export function createAccountAsAdmin(admin: AppUser, input: AdminAccountInput): { user?: AppUser; error?: string } {
  if (admin.role !== "admin") return { error: "Hanya admin yang dapat membuat akun." };
  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();
  if (name.length < 2) return { error: "Nama minimal 2 karakter." };
  if (!/^\S+@\S+\.\S+$/.test(email)) return { error: "Masukkan email yang valid." };
  if (input.password.length < 6) return { error: "Kata sandi minimal 6 karakter." };

  let coachProfile: Coach | undefined;
  if (input.role === "coach") {
    if (!input.sport || !input.specialty?.trim() || !input.location?.trim() || input.experience === undefined || input.price === undefined) {
      return { error: "Lengkapi olahraga, spesialisasi, pengalaman, tarif, dan lokasi coach." };
    }
    if (!isSport(input.sport) || !Number.isInteger(input.experience) || input.experience < 0 || !Number.isFinite(input.price) || input.price < 1000) {
      return { error: "Olahraga, pengalaman, atau tarif coach tidak valid." };
    }
    coachProfile = {
      id: `coach-${Date.now().toString(36)}`,
      name,
      accountEmail: email,
      sport: input.sport,
      specialty: input.specialty.trim(),
      experience: input.experience,
      rating: 5,
      reviews: 0,
      price: input.price,
      location: input.location.trim(),
      image: seededCoaches[0].image,
      initials: name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase(),
    };
  }

  const user = createUserByAdmin({ name, email, password: input.password, role: input.role });
  if (!user) return { error: "Email ini sudah digunakan oleh akun lain." };
  if (coachProfile) saveCoach(coachProfile);
  return { user };
}

export type AdminCoachUpdateInput = Pick<Coach, "name" | "sport" | "specialty" | "experience" | "price" | "location" | "image">;

export function updateCoachAsAdmin(admin: AppUser, coachId: string, input: AdminCoachUpdateInput): { coach?: Coach; error?: string } {
  if (admin.role !== "admin") return { error: "Hanya admin yang dapat mengubah profil coach." };
  const coach = getCoachById(coachId);
  if (!coach) return { error: "Profil coach tidak ditemukan." };
  const name = input.name.trim();
  const specialty = input.specialty.trim();
  const location = input.location.trim();
  if (name.length < 2) return { error: "Nama minimal 2 karakter." };
  if (!isSport(input.sport)) return { error: "Pilih kategori olahraga yang tersedia." };
  if (specialty.length < 3 || specialty.length > 100) return { error: "Spesialisasi harus berisi 3–100 karakter." };
  if (!Number.isInteger(input.experience) || input.experience < 0 || input.experience > 60) return { error: "Pengalaman harus antara 0–60 tahun." };
  if (!Number.isFinite(input.price) || input.price < 1000 || input.price > 100000000) return { error: "Tarif sesi harus antara Rp1.000 dan Rp100.000.000." };
  if (location.length < 2 || location.length > 80) return { error: "Lokasi harus berisi 2–80 karakter." };
  let image: string;
  try {
    const url = new URL(input.image.trim());
    if (url.protocol !== "https:" && url.protocol !== "http:") return { error: "Foto profil harus menggunakan URL HTTP atau HTTPS." };
    image = url.toString();
  } catch {
    return { error: "Masukkan URL foto profil yang valid." };
  }

  const updated: Coach = {
    ...coach,
    name,
    sport: input.sport,
    specialty,
    experience: input.experience,
    price: Math.round(input.price),
    location,
    image,
    initials: name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase(),
  };
  saveCoach(updated);
  return { coach: updated };
}

export function deleteCoachAsAdmin(admin: AppUser, coachId: string): { coach?: Coach; error?: string } {
  if (admin.role !== "admin") return { error: "Hanya admin yang dapat menghapus profil coach." };
  const coach = deleteCoachById(coachId);
  if (!coach) return { error: "Profil coach tidak ditemukan." };
  removeRegisteredUser(coach.accountEmail);
  return { coach };
}