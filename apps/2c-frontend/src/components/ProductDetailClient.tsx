"use client";

import { useState } from "react";
import type { ProductDetailDto, PublicProductDto } from "@startup-setup-commerce/sandbox-contract";
import { formatGbp } from "@/lib/money";
import { PurchaseIntentForm, type PurchaseIntentItem } from "./PurchaseIntentForm";

interface ProductDetailClientProps {
  product: ProductDetailDto;
}

export function ProductDetailClient({ product }: ProductDetailClientProps) {
  const [items, setItems] = useState<PurchaseIntentItem[]>([]);
  const [submittedOrderNumber, setSubmittedOrderNumber] = useState<string | null>(null);

  function addProduct(nextProduct: PublicProductDto) {
    if (nextProduct.status !== "active" || nextProduct.displayPricePence === null) {
      return;
    }

    setSubmittedOrderNumber(null);
    setItems((currentItems) => {
      const existingItem = currentItems.find((item) => item.product.id === nextProduct.id);

      if (existingItem) {
        return currentItems.map((item) =>
          item.product.id === nextProduct.id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }

      return [...currentItems, { product: nextProduct, quantity: 1 }];
    });
  }

  const title = product.frontendTitle ?? product.displayNameEn;

  return (
    <main style={{ margin: "0 auto", maxWidth: "1040px", padding: "32px 20px" }}>
      <p>
        <a href="/">← Back to scenes</a>
      </p>

      <header style={{ display: "grid", gap: "8px" }}>
        <p>{product.setupRole ?? "Setup product"}</p>
        <h1>{title}</h1>
        {product.frontendSubtitle ? <p>{product.frontendSubtitle}</p> : null}
        <p>{product.shortDescription}</p>
        <p>{formatGbp(product.displayPricePence)}</p>
      </header>

      <section
        aria-label="Product overview"
        style={{ display: "grid", gap: "24px", gridTemplateColumns: "minmax(0, 1fr) minmax(280px, 0.8fr)" }}
      >
        <div>
          <img
            alt={product.displayNameEn}
            src={product.imageUrl}
            style={{ borderRadius: "18px", display: "block", width: "100%" }}
          />
          {product.assets.length > 0 ? (
            <div style={{ display: "grid", gap: "10px", marginTop: "12px" }}>
              {product.assets.map((asset) => (
                <img
                  alt={asset.notes ?? product.displayNameEn}
                  key={asset.id}
                  src={asset.url}
                  style={{ borderRadius: "12px", display: "block", width: "100%" }}
                />
              ))}
            </div>
          ) : null}
        </div>

        <aside style={{ display: "grid", gap: "16px" }}>
          {product.sceneFitDescription ? (
            <section>
              <h2>Scene fit</h2>
              <p>{product.sceneFitDescription}</p>
            </section>
          ) : null}
          {product.problemSolved ? (
            <section>
              <h2>Problem solved</h2>
              <p>{product.problemSolved}</p>
            </section>
          ) : null}
          {product.audienceFit || product.audienceMisfit ? (
            <section>
              <h2>Audience fit</h2>
              {product.audienceFit ? <p>{product.audienceFit}</p> : null}
              {product.audienceMisfit ? <p>Not ideal for: {product.audienceMisfit}</p> : null}
            </section>
          ) : null}
          {product.detailDescription ? (
            <section>
              <h2>Details</h2>
              <p>{product.detailDescription}</p>
            </section>
          ) : null}
          <button
            disabled={product.status !== "active" || product.displayPricePence === null}
            onClick={() => addProduct(product)}
            type="button"
          >
            Add to current setup
          </button>
        </aside>
      </section>

      <section aria-label="Bundle membership">
        <h2>Bundle membership</h2>
        {product.bundles.length === 0 ? (
          <p>This product is not attached to a public bundle yet.</p>
        ) : (
          <ul>
            {product.bundles.map((bundle) => (
              <li key={bundle.id}>
                <span>{bundle.title}</span>
                {bundle.tier ? ` · ${bundle.tier}` : ""}
                {bundle.sceneTags.length > 0 ? ` · ${bundle.sceneTags.join(", ")}` : ""}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-label="Alternatives">
        <h2>Alternative picks</h2>
        {product.alternatives.length === 0 ? (
          <p>No public alternatives are configured yet.</p>
        ) : (
          <div style={{ display: "grid", gap: "12px" }}>
            {product.alternatives.map((alternative) => (
              <article key={alternative.id} style={cardStyle}>
                <h3>{alternative.publicLabel}</h3>
                <p>{alternative.reason}</p>
                {alternative.useCase ? <p>{alternative.useCase}</p> : null}
                <p>{alternative.alternativeProduct.displayNameEn}</p>
                <button
                  disabled={
                    alternative.alternativeProduct.status !== "active" ||
                    alternative.alternativeProduct.displayPricePence === null
                  }
                  onClick={() => addProduct(alternative.alternativeProduct)}
                  type="button"
                >
                  Add alternative
                </button>
              </article>
            ))}
          </div>
        )}
      </section>

      <section aria-label="Current setup">
        <h2>Current setup</h2>
        {items.length === 0 ? (
          <p>Add this product or an alternative to submit a purchase intent.</p>
        ) : (
          <ul>
            {items.map((item) => (
              <li key={item.product.id}>
                {item.quantity} × {item.product.displayNameEn} —{" "}
                {formatGbp((item.product.displayPricePence ?? 0) * item.quantity)}
              </li>
            ))}
          </ul>
        )}

        <PurchaseIntentForm items={items} onSubmitted={setSubmittedOrderNumber} />

        {submittedOrderNumber ? (
          <p role="status">
            Purchase intent submitted. Mock order: {submittedOrderNumber}. No payment was taken.
          </p>
        ) : null}
      </section>
    </main>
  );
}

const cardStyle = {
  border: "1px solid #d4d4d8",
  borderRadius: "12px",
  display: "grid",
  gap: "8px",
  padding: "14px",
} satisfies React.CSSProperties;
