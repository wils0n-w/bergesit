import { getCoaches, getSports, type Sport } from "@/models/coaches";

export function loadCatalog(selectedSport?: Sport) {
  return {
    sports: getSports(),
    coaches: getCoaches(selectedSport),
    totalCoaches: getCoaches().length,
  };
}