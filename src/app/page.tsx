import { CatalogPage } from "@/features/catalog/components/catalog-page";
import { loadBrowseCatalog } from "@/lib/catalog/load-catalog";

export default async function Page() {
  return <CatalogPage catalog={loadBrowseCatalog()} />;
}
