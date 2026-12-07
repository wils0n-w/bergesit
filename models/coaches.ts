import database from "@/data/database.json";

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

export const coaches = database.coaches as Coach[];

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