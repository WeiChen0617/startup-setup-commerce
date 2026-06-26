import Link from "next/link";
import { BundleCreateForm } from "@/components/BundleCreateForm";

export default function BundlesPage() {
  return (
    <main style={{ margin: "0 auto", maxWidth: "820px", padding: "40px 20px" }}>
      <p>
        <Link href="/">← Back to console</Link>
      </p>

      <header>
        <p>Bundle write sandbox</p>
        <h1>Bundles</h1>
        <p>Create one test bundle by pasting a Scene ID and Product ID from the backend data.</p>
      </header>

      <BundleCreateForm />
    </main>
  );
}
