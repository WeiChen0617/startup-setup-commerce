"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type {
  AdminProductDto,
  PromptTemplateDto,
  UpdateProductInput,
} from "@startup-setup-commerce/sandbox-contract";
import {
  approveProduct,
  publishProduct,
  rejectProduct,
  updateProduct,
} from "@/lib/api";
import { AssetUrlEditor } from "./AssetUrlEditor";
import { ProductAlternativeEditor } from "./ProductAlternativeEditor";
import { ProductEditor } from "./ProductEditor";
import { ProductStatusActions } from "./ProductStatusActions";
import { PromptTemplatePanel } from "./PromptTemplatePanel";

interface ProductDetailClientProps {
  product: AdminProductDto;
  productOptions: AdminProductDto[];
  promptTemplates: PromptTemplateDto[];
}

export function ProductDetailClient({
  product: initialProduct,
  productOptions,
  promptTemplates,
}: ProductDetailClientProps) {
  const router = useRouter();
  const [product, setProduct] = useState(initialProduct);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function runMutation(
    successMessage: string,
    mutation: () => Promise<AdminProductDto>,
  ) {
    setSaving(true);
    setMessage(null);
    setErrorMessage(null);

    try {
      const updatedProduct = await mutation();
      setProduct(updatedProduct);
      setMessage(successMessage);
      router.refresh();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Product action failed.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div style={{ display: "grid", gap: "20px" }}>
      {message ? <p role="status">{message}</p> : null}
      {errorMessage ? <p role="alert">{errorMessage}</p> : null}

      <ProductStatusActions
        disabled={saving}
        onApprove={() =>
          runMutation("Product approved.", () => approveProduct(product.id))
        }
        onPublish={() =>
          runMutation("Product published to 2C.", () => publishProduct(product.id))
        }
        onReject={(reason) =>
          runMutation("Product rejected.", () =>
            rejectProduct(product.id, { rejectionReason: reason }),
          )
        }
        onSetMissingPrice={() =>
          runMutation("Product marked as missing price.", () =>
            updateProduct(product.id, { status: "missing_price" }),
          )
        }
        onSetUnavailable={() =>
          runMutation("Product marked as unavailable.", () =>
            updateProduct(product.id, { status: "unavailable" }),
          )
        }
      />

      <ProductEditor
        product={product}
        onSave={(input: UpdateProductInput) =>
          runMutation("Product saved.", () => updateProduct(product.id, input))
        }
      />

      <ProductAlternativeEditor
        currentProductId={product.id}
        initialAlternatives={product.alternatives}
        productOptions={productOptions}
      />

      <AssetUrlEditor
        initialAssets={product.assets}
        ownerId={product.id}
        ownerType="product"
      />

      <PromptTemplatePanel initialTemplates={promptTemplates} productId={product.id} />
    </div>
  );
}
