import { getCoachById } from "@/models/coaches";
import { writeOrder, type CoachingOrder } from "@/models/orders";
import type { AppUser } from "@/models/users";

export type BookingInput = { coachId: string; date: string; time: string; location: string };

export function createBooking(input: BookingInput, user: AppUser): { order?: CoachingOrder; error?: string } {
  const coach = getCoachById(input.coachId);
  if (!coach) return { error: "Pelatih tidak ditemukan. Silakan pilih pelatih lagi." };
  if (!input.date || !input.time || !input.location.trim()) return { error: "Lengkapi tanggal, waktu, dan lokasi sesi." };
  if (new Date(`${input.date}T${input.time}`) < new Date()) return { error: "Pilih jadwal yang masih akan datang." };

  const order: CoachingOrder = {
    id: `RG-${Date.now().toString().slice(-6)}`,
    userEmail: user.email,
    userName: user.name,
    coachId: coach.id,
    coachName: coach.name,
    sport: coach.sport,
    date: input.date,
    time: input.time,
    location: input.location.trim(),
    price: coach.price,
    status: "Menunggu",
    createdAt: new Date().toISOString(),
  };
  return { order: writeOrder(order) };
}