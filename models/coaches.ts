export type Sport = "Padel" | "Tenis" | "Yoga" | "Lari" | "Renang" | "Badminton";

export type Coach = {
  id: string;
  name: string;
  accountEmail: string;
  sport: Sport;
  specialty: string;
  experience: number;
  rating: number;
  reviews: number;
  price: number;
  location: string;
  image: string;
  initials: string;
  badge?: string;
};

const sportOptions: { name: Sport; icon: string }[] = [
  { name: "Padel", icon: "◉" },
  { name: "Tenis", icon: "◌" },
  { name: "Yoga", icon: "✳" },
  { name: "Lari", icon: "↗" },
  { name: "Renang", icon: "≈" },
  { name: "Badminton", icon: "⌁" },
];

export const coaches: Coach[] = [
  { id: "c1", name: "Rizky Pratama", accountEmail: "coach@gmail.com", sport: "Padel", specialty: "Beginner friendly · Taktik", experience: 6, rating: 4.98, reviews: 124, price: 250000, location: "Batam Centre", image: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=720&q=85", initials: "RP", badge: "Top coach" },
  { id: "c2", name: "Nadia Putri", accountEmail: "nadia.putri@coach.raga.demo", sport: "Yoga", specialty: "Vinyasa · Mobility", experience: 8, rating: 4.96, reviews: 89, price: 220000, location: "Nagoya", image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=720&q=85", initials: "NP", badge: "Pilihan" },
  { id: "c3", name: "Andreas Wijaya", accountEmail: "andreas.wijaya@coach.raga.demo", sport: "Tenis", specialty: "Teknik dasar · Footwork", experience: 7, rating: 4.93, reviews: 76, price: 275000, location: "Sukajadi", image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=720&q=85", initials: "AW" },
  { id: "c4", name: "Maya Lestari", accountEmail: "maya.lestari@coach.raga.demo", sport: "Lari", specialty: "5K · Performance", experience: 5, rating: 4.97, reviews: 63, price: 180000, location: "Batam Centre", image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=720&q=85", initials: "ML", badge: "Top coach" },
  { id: "c5", name: "Fajar Ramadhan", accountEmail: "fajar.ramadhan@coach.raga.demo", sport: "Renang", specialty: "Teknik · Water confidence", experience: 9, rating: 4.95, reviews: 58, price: 230000, location: "Harbour Bay", image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=720&q=85", initials: "FR" },
  { id: "c6", name: "Dimas Saputra", accountEmail: "dimas.saputra@coach.raga.demo", sport: "Badminton", specialty: "Footwork · Smash", experience: 6, rating: 4.92, reviews: 51, price: 200000, location: "Bengkong", image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=720&q=85", initials: "DS" },
  { id: "c7", name: "Bima Santoso", accountEmail: "bima.santoso@coach.raga.demo", sport: "Padel", specialty: "Doubles · Serve & volley", experience: 4, rating: 4.91, reviews: 42, price: 225000, location: "Sukajadi", image: "https://images.unsplash.com/photo-1504593811423-6dd665756598?auto=format&fit=crop&w=720&q=85", initials: "BS" },
  { id: "c8", name: "Clara Siregar", accountEmail: "clara.siregar@coach.raga.demo", sport: "Tenis", specialty: "Junior · Rally consistency", experience: 6, rating: 4.95, reviews: 47, price: 250000, location: "Batam Centre", image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=720&q=85", initials: "CS" },
  { id: "c9", name: "Ayu Maharani", accountEmail: "ayu.maharani@coach.raga.demo", sport: "Yoga", specialty: "Hatha · Breathwork", experience: 5, rating: 4.94, reviews: 39, price: 200000, location: "Bengkong", image: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=720&q=85", initials: "AM" },
  { id: "c10", name: "Rangga Prakoso", accountEmail: "rangga.prakoso@coach.raga.demo", sport: "Lari", specialty: "Half marathon · Form", experience: 8, rating: 4.99, reviews: 68, price: 210000, location: "Nagoya", image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=720&q=85", initials: "RP" },
  { id: "c11", name: "Salsa Amelia", accountEmail: "salsa.amelia@coach.raga.demo", sport: "Renang", specialty: "Kids · Beginner lessons", experience: 7, rating: 4.97, reviews: 44, price: 215000, location: "Batam Centre", image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=720&q=85", initials: "SA" },
  { id: "c12", name: "Kevin Tanu", accountEmail: "kevin.tanu@coach.raga.demo", sport: "Badminton", specialty: "Singles · Game strategy", experience: 10, rating: 4.96, reviews: 72, price: 240000, location: "Nagoya", image: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=720&q=85", initials: "KT" },
];

const COACHES_KEY = "raga.coaches.v1";
const REMOVED_COACHES_KEY = "raga.coaches.removed.v1";

function readRemovedCoachIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const stored = JSON.parse(window.localStorage.getItem(REMOVED_COACHES_KEY) ?? "[]") as unknown;
    return Array.isArray(stored) ? stored.filter((id): id is string => typeof id === "string") : [];
  } catch {
    return [];
  }
}

export function readCoaches(): Coach[] {
  if (typeof window === "undefined") return coaches;
  const removedIds = new Set(readRemovedCoachIds());
  try {
    const stored = JSON.parse(window.localStorage.getItem(COACHES_KEY) ?? "null") as Coach[] | null;
    if (!Array.isArray(stored)) return coaches.filter((coach) => !removedIds.has(coach.id));
    const storedIds = new Set(stored.map((coach) => coach.id));
    return [...coaches.filter((coach) => !storedIds.has(coach.id) && !removedIds.has(coach.id)), ...stored.filter((coach) => !removedIds.has(coach.id))];
  } catch {
    return coaches.filter((coach) => !removedIds.has(coach.id));
  }
}

export function saveCoach(coach: Coach) {
  const removedIds = readRemovedCoachIds().filter((id) => id !== coach.id);
  window.localStorage.setItem(REMOVED_COACHES_KEY, JSON.stringify(removedIds));
  const current = readCoaches().filter((item) => item.id !== coach.id);
  const updated = [...current, coach];
  window.localStorage.setItem(COACHES_KEY, JSON.stringify(updated));
  return updated;
}

export function removeCoachByEmail(email: string) {
  const normalizedEmail = email.trim().toLowerCase();
  const matching = readCoaches().filter((coach) => coach.accountEmail.toLowerCase() === normalizedEmail);
  const removedIds = new Set([...readRemovedCoachIds(), ...matching.map((coach) => coach.id)]);
  window.localStorage.setItem(REMOVED_COACHES_KEY, JSON.stringify([...removedIds]));
  const next = readCoaches().filter((coach) => coach.accountEmail.toLowerCase() !== normalizedEmail);
  window.localStorage.setItem(COACHES_KEY, JSON.stringify(next));
}

export function deleteCoachById(id: string) {
  const coach = getCoachById(id);
  if (!coach) return undefined;
  const removedIds = new Set([...readRemovedCoachIds(), id]);
  window.localStorage.setItem(REMOVED_COACHES_KEY, JSON.stringify([...removedIds]));
  const next = readCoaches().filter((item) => item.id !== id);
  window.localStorage.setItem(COACHES_KEY, JSON.stringify(next));
  return coach;
}

export function getSports() {
  const listedCoaches = readCoaches();
  return sportOptions.map((sport) => ({ ...sport, count: listedCoaches.filter((coach) => coach.sport === sport.name).length }));
}

export function getCoaches(sport?: Sport) {
  const listedCoaches = readCoaches();
  return sport ? listedCoaches.filter((coach) => coach.sport === sport) : listedCoaches;
}

export function getCoachById(id: string) {
  return readCoaches().find((coach) => coach.id === id);
}

export function getCoachByEmail(email: string) {
  const normalizedEmail = email.trim().toLowerCase();
  return readCoaches().find((coach) => coach.accountEmail.toLowerCase() === normalizedEmail);
}

export function isSport(value: string): value is Sport {
  return sportOptions.some((sport) => sport.name === value);
}