import Link from "next/link";
import { ProductCreateForm } from "@/components/ProductCreateForm";

export default function ProductsPage() {
  return (
    <main style={{ margin: "0 auto", maxWidth: "960px", padding: "40px 20px" }}>
      <p>
        <Link href="/">← Back to console</Link>
      </p>

      <header>
        <p>Product write sandbox</p>
        <h1>Products</h1>
        <p>Create one test product, then attach it to a hotspot from the Scenes page.</p>
      </header>

      <ProductCreateForm />
    </main>
  );
}
