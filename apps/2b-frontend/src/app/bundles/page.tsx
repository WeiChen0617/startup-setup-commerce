import Link from "next/link";
import { BundleTierEditor } from "@/components/BundleTierEditor";
import { BundleCreateForm } from "@/components/BundleCreateForm";
import { PromptTemplatePanel } from "@/components/PromptTemplatePanel";
import {
  listAdminBundles,
  listAdminProducts,
  listPromptTemplates,
} from "@/lib/api";

export default async function BundlesPage() {
  const [bundles, approvedProducts, promptTemplates] = await Promise.all([
    listAdminBundles(),
    listAdminProducts({ curationStatus: "approved" }),
    listPromptTemplates(),
  ]);

  return (
    <main style={{ margin: "0 auto", maxWidth: "1040px", padding: "40px 20px" }}>
      <p>
        <Link href="/">← Back to console</Link>
      </p>

      <header>
        <p>Bundle write sandbox</p>
        <h1>Bundles</h1>
        <p>Maintain tiered bundles, product purchase order, and bundle copy drafts.</p>
      </header>

      <div style={{ display: "grid", gap: "20px" }}>
        <BundleTierEditor bundles={bundles} products={approvedProducts} />

        <PromptTemplatePanel
          bundleOptions={bundles.map((bundle) => ({
            id: bundle.id,
            title: bundle.title,
          }))}
          initialTemplates={promptTemplates}
        />

        <BundleCreateForm />
      </div>
    </main>
  );
}
