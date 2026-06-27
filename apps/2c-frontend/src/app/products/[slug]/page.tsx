import { ProductDetailClient } from "@/components/ProductDetailClient";
import { getProduct } from "@/lib/api";

interface ProductPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProduct(slug);

  return <ProductDetailClient product={product} />;
}
