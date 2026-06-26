"use client";

import type { ProductDto } from "@startup-setup-commerce/sandbox-contract";
import { formatGbp } from "@/lib/money";

interface ProductPickerProps {
  products: ProductDto[];
  onAddProduct: (product: ProductDto) => void;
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
            <h3>{product.displayNameEn}</h3>
            <p>{product.shortDescription}</p>
            <p>{product.recommendationReason}</p>
            <p>{priceLabel}</p>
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
          </article>
        );
      })}
    </div>
  );
}
