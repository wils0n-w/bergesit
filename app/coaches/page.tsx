import CoachesView from "@/views/coaches-view";
import { loadCatalog } from "@/controllers/catalog-controller";

export const metadata = {
  title: "Temukan Coach — Raga",
  description: "Cari coach olahraga personal terbaik di Batam berdasarkan kategori, lokasi, harga, dan ulasan.",
};

export default function CoachesPage() {
  const catalog = loadCatalog();
  return <CoachesView coaches={catalog.coaches} sports={catalog.sports} />;
}
