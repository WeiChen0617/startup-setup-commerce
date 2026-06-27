import Link from "next/link";
import { ProductCurationTable } from "@/components/ProductCurationTable";
import { listAdminProducts } from "@/lib/api";

export default async function ProductsPage() {
  const products = await listAdminProducts();

  return (
    <main style={{ margin: "0 auto", maxWidth: "1180px", padding: "40px 20px" }}>
      <p>
        <Link href="/">← Back to console</Link>
      </p>

      <header>
        <p>Product curation pool</p>
        <h1>Products</h1>
        <p>Review commercial signals, curation status, and supplier confidence before publishing to 2C.</p>
      </header>

      <ProductCurationTable products={products} />
    </main>
  );
}
