import { loadCatalog } from "@/controllers/catalog-controller";
import HomeView from "@/views/home-view";

export default function Home() {
  const catalog = loadCatalog();
  return <HomeView {...catalog} />;
}
