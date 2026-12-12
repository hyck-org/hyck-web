import { ShopCatalog } from "@/components/storefront/ShopCatalog";

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; sort?: string; category?: string }>;
}) {
  const params = await searchParams;
  return (
    <ShopCatalog
      initialCategory={params.category || "all"}
      initialSearch={params.search || ""}
      initialSort={params.sort || "newest"}
    />
  );
}
