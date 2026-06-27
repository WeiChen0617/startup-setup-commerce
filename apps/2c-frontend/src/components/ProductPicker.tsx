"use client";

import Link from "next/link";
import type { PublicProductDto } from "@startup-setup-commerce/sandbox-contract";
import { formatGbp } from "@/lib/money";

interface ProductPickerProps {
  products: PublicProductDto[];
  onAddProduct: (product: PublicProductDto) => void;
}

export function ProductPicker({ products, onAddProduct }: ProductPickerProps) {
  if (products.length === 0) {
    return <p>No products are attached to this hotspot yet.</p>;
  }

  return (
    <div aria-label="Product options">
      {products.map((product) => {
        const canAdd = product.status === "active" && product.displayPricePence !== null;
        const priceLabel = formatGbp(product.displayPricePence);
        const buttonLabel = canAdd
          ? `Add ${product.displayNameEn}`
          : `Price pending ${product.displayNameEn}`;

        return (
          <article
            key={product.id}
            style={{
              border: "1px solid #d4d4d8",
              borderRadius: "12px",
              marginBlockEnd: "12px",
              padding: "16px",
            }}
          >
            <h3>{product.frontendTitle ?? product.displayNameEn}</h3>
            {product.frontendSubtitle ? <p>{product.frontendSubtitle}</p> : null}
            <p>{product.shortDescription}</p>
            <p>{product.recommendationReason}</p>
            {product.sceneFitDescription ? <p>{product.sceneFitDescription}</p> : null}
            <p>{priceLabel}</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
              <button
                aria-label={buttonLabel}
                disabled={!canAdd}
                onClick={() => {
                  if (canAdd) {
                    onAddProduct(product);
                  }
                }}
                type="button"
              >
                {canAdd ? "Add" : "Price pending"}
              </button>
              <Link href={`/products/${product.slug}`}>View details</Link>
            </div>
          </article>
        );
      })}
    </div>
  );
}
