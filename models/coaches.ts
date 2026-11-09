export type Sport = "Padel" | "Tenis" | "Yoga" | "Lari" | "Renang" | "Badminton";

export type Coach = {
  id: string;
  name: string;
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

export const sports: { name: Sport; icon: string; count: number }[] = [
  { name: "Padel", icon: "◉", count: 2 },
  { name: "Tenis", icon: "◌", count: 2 },
  { name: "Yoga", icon: "✳", count: 2 },
  { name: "Lari", icon: "↗", count: 2 },
  { name: "Renang", icon: "≈", count: 2 },
  { name: "Badminton", icon: "⌁", count: 2 },
];

export const coaches: Coach[] = [
  { id: "c1", name: "Rizky Pratama", sport: "Padel", specialty: "Beginner friendly · Taktik", experience: 6, rating: 4.98, reviews: 124, price: 250000, location: "Batam Centre", image: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=720&q=85", initials: "RP", badge: "Top coach" },
  { id: "c2", name: "Nadia Putri", sport: "Yoga", specialty: "Vinyasa · Mobility", experience: 8, rating: 4.96, reviews: 89, price: 220000, location: "Nagoya", image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=720&q=85", initials: "NP", badge: "Pilihan" },
  { id: "c3", name: "Andreas Wijaya", sport: "Tenis", specialty: "Teknik dasar · Footwork", experience: 7, rating: 4.93, reviews: 76, price: 275000, location: "Sukajadi", image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=720&q=85", initials: "AW" },
  { id: "c4", name: "Maya Lestari", sport: "Lari", specialty: "5K · Performance", experience: 5, rating: 4.97, reviews: 63, price: 180000, location: "Batam Centre", image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=720&q=85", initials: "ML", badge: "Top coach" },
  { id: "c5", name: "Fajar Ramadhan", sport: "Renang", specialty: "Teknik · Water confidence", experience: 9, rating: 4.95, reviews: 58, price: 230000, location: "Harbour Bay", image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=720&q=85", initials: "FR" },
  { id: "c6", name: "Dimas Saputra", sport: "Badminton", specialty: "Footwork · Smash", experience: 6, rating: 4.92, reviews: 51, price: 200000, location: "Bengkong", image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=720&q=85", initials: "DS" },
  { id: "c7", name: "Bima Santoso", sport: "Padel", specialty: "Doubles · Serve & volley", experience: 4, rating: 4.91, reviews: 42, price: 225000, location: "Sukajadi", image: "https://images.unsplash.com/photo-1504593811423-6dd665756598?auto=format&fit=crop&w=720&q=85", initials: "BS" },
  { id: "c8", name: "Clara Siregar", sport: "Tenis", specialty: "Junior · Rally consistency", experience: 6, rating: 4.95, reviews: 47, price: 250000, location: "Batam Centre", image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=720&q=85", initials: "CS" },
  { id: "c9", name: "Ayu Maharani", sport: "Yoga", specialty: "Hatha · Breathwork", experience: 5, rating: 4.94, reviews: 39, price: 200000, location: "Bengkong", image: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=720&q=85", initials: "AM" },
  { id: "c10", name: "Rangga Prakoso", sport: "Lari", specialty: "Half marathon · Form", experience: 8, rating: 4.99, reviews: 68, price: 210000, location: "Nagoya", image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=720&q=85", initials: "RP" },
  { id: "c11", name: "Salsa Amelia", sport: "Renang", specialty: "Kids · Beginner lessons", experience: 7, rating: 4.97, reviews: 44, price: 215000, location: "Batam Centre", image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=720&q=85", initials: "SA" },
  { id: "c12", name: "Kevin Tanu", sport: "Badminton", specialty: "Singles · Game strategy", experience: 10, rating: 4.96, reviews: 72, price: 240000, location: "Nagoya", image: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=720&q=85", initials: "KT" },
];

export function getCoaches(sport?: Sport) {
  return sport ? coaches.filter((coach) => coach.sport === sport) : coaches;
}

export function getCoachById(id: string) {
  return coaches.find((coach) => coach.id === id);
}