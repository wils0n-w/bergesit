import { getCoaches, sports, type Sport } from "@/models/coaches";

export function loadCatalog(selectedSport?: Sport) {
  return {
    sports,
    coaches: getCoaches(selectedSport),
    totalCoaches: getCoaches().length,
  };
}