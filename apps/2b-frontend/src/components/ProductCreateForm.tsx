"use client";

import { useState } from "react";
import { createProduct } from "@/lib/api";

const productPayload = {
  slug: "desk-mat",
  name: "桌垫",
  displayNameEn: "Desk Mat",
  imageUrl: "https://images.unsplash.com/photo-2",
  shortDescription: "A desk mat for visual calm.",
  recommendationReason: "Good low-risk add-on.",
  displayPricePence: 1599,
  estimatedCostPence: 500,
  procurementPlatform: "1688",
  procurementSourceName: "Example supplier",
  procurementUrl: "https://example.com/procurement/desk-mat",
  ukReferencePricePence: 2499,
  status: "active" as const,
  notes: "Created from the sandbox console.",
};

export function ProductCreateForm() {
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleClick() {
    setSaving(true);
    setMessage(null);
    setError(null);

    try {
      await createProduct(productPayload);
      setMessage("Product saved. Refresh the scene or attach it to a hotspot to expose it on 2C.");
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : "Product could not be saved.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section
      style={{
        border: "1px solid #d4d4d8",
        borderRadius: "14px",
        marginTop: "24px",
        padding: "18px",
      }}
    >
      <h2>Create test product</h2>
      <p>Creates Desk Mat as a seeded-style product.</p>
      <button disabled={saving} onClick={handleClick} type="button">
        {saving ? "Creating..." : "Create Desk Mat"}
      </button>
      {message ? <p style={{ color: "#047857" }}>{message}</p> : null}
      {error ? <p role="alert" style={{ color: "#b91c1c" }}>{error}</p> : null}
    </section>
  );
}
