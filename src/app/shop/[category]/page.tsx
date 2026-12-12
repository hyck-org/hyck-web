import { ShopCatalog } from "@/components/storefront/ShopCatalog";

export default async function CategoryShopPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  return <ShopCatalog initialCategory={category} />;
}
