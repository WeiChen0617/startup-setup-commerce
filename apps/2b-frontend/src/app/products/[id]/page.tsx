import Link from "next/link";
import { ProductDetailClient } from "@/components/ProductDetailClient";
import {
  getAdminProduct,
  listAdminProducts,
  listPromptTemplates,
} from "@/lib/api";

interface ProductDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function ProductDetailPage({ params }: ProductDetailPageProps) {
  const { id } = await params;
  const [product, productOptions, promptTemplates] = await Promise.all([
    getAdminProduct(id),
    listAdminProducts({ curationStatus: "approved" }),
    listPromptTemplates(),
  ]);

  return (
    <main style={{ margin: "0 auto", maxWidth: "1040px", padding: "40px 20px" }}>
      <p>
        <Link href="/products">← Back to products</Link>
      </p>

      <header>
        <p>
          {product.curationStatus} · {product.status}
        </p>
        <h1>{product.displayNameEn}</h1>
        <p>{product.shortDescription}</p>
      </header>

      <ProductDetailClient
        product={product}
        productOptions={productOptions}
        promptTemplates={promptTemplates}
      />
    </main>
  );
}
