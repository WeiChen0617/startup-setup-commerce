"use client";

import type { BundleDto, BundleTier } from "@startup-setup-commerce/sandbox-contract";
import { formatGbp } from "@/lib/money";

interface BudgetBundleSectionProps {
  bundles: BundleDto[];
  onAddBundle: (bundle: BundleDto) => void;
}

const tierLabels: Array<{ tier: BundleTier; label: string }> = [
  { tier: "starter", label: "Starter" },
  { tier: "balanced", label: "Balanced" },
  { tier: "pro", label: "Pro" },
];

export function BudgetBundleSection({ bundles, onAddBundle }: BudgetBundleSectionProps) {
  if (bundles.length === 0) {
    return <p>No bundles are configured for this scene yet.</p>;
  }

  return (
    <div style={{ display: "grid", gap: "16px" }}>
      {tierLabels.map(({ tier, label }) => {
        const tierBundles = bundles.filter((bundle) => bundle.tier === tier);

        return (
          <section key={tier} style={sectionStyle}>
            <h3>{label}</h3>
            {tierBundles.length === 0 ? (
              <p>No {label.toLowerCase()} bundle is available yet.</p>
            ) : (
              tierBundles.map((bundle) => (
                <article key={bundle.id} style={cardStyle}>
                  <header>
                    <h4>{bundle.title}</h4>
                    <p>{bundle.displayCopy ?? bundle.description}</p>
                    {bundle.budgetPositioning ? <p>{bundle.budgetPositioning}</p> : null}
                    {bundle.audienceFit ? <p>{bundle.audienceFit}</p> : null}
                    {bundle.sceneTags.length > 0 ? (
                      <p>{bundle.sceneTags.join(", ")}</p>
                    ) : null}
                  </header>

                  {bundle.purchaseOrderNote ? <p>{bundle.purchaseOrderNote}</p> : null}
                  <ol>
                    {[...bundle.products]
                      .sort((left, right) => left.purchaseOrder - right.purchaseOrder)
                      .map((product) => (
                        <li key={product.id}>
                          <span>
                            {product.purchaseOrder}. {product.displayNameEn}
                          </span>
                          {" · "}
                          {product.quantity} × {formatGbp(product.displayPricePence)}
                        </li>
                      ))}
                  </ol>
                  <p>
                    Total: <strong>{formatGbp(bundleTotal(bundle))}</strong>
                  </p>
                  <button onClick={() => onAddBundle(bundle)} type="button">
                    Add {bundle.title}
                  </button>
                </article>
              ))
            )}
          </section>
        );
      })}
    </div>
  );
}

function bundleTotal(bundle: BundleDto): number {
  return bundle.products.reduce(
    (total, product) => total + (product.displayPricePence ?? 0) * product.quantity,
    0,
  );
}

const sectionStyle = {
  border: "1px solid #d4d4d8",
  borderRadius: "14px",
  display: "grid",
  gap: "12px",
  padding: "16px",
} satisfies React.CSSProperties;

const cardStyle = {
  border: "1px solid #e4e4e7",
  borderRadius: "12px",
  display: "grid",
  gap: "10px",
  padding: "14px",
} satisfies React.CSSProperties;
