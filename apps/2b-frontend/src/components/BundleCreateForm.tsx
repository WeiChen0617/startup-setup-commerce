"use client";

import { FormEvent, useState } from "react";
import { createBundle } from "@/lib/api";

export function BundleCreateForm() {
  const [sceneId, setSceneId] = useState("");
  const [productId, setProductId] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage(null);
    setError(null);

    try {
      await createBundle({
        sceneId,
        slug: "corner-starter",
        title: "Corner Starter",
        description: "Minimal small-room bundle.",
        products: [{ productId, quantity: 1 }],
        sortOrder: 1,
        enabled: true,
      });
      setMessage("Bundle saved. It can now act as a psychological anchor on the scene page.");
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : "Bundle could not be saved.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        border: "1px solid #d4d4d8",
        borderRadius: "14px",
        display: "grid",
        gap: "12px",
        marginTop: "24px",
        padding: "18px",
      }}
    >
      <h2>Create corner starter bundle</h2>
      <label style={{ display: "grid", gap: "4px" }}>
        <span>Scene ID</span>
        <input
          onChange={(event) => setSceneId(event.target.value)}
          required
          type="text"
          value={sceneId}
        />
      </label>
      <label style={{ display: "grid", gap: "4px" }}>
        <span>Product ID</span>
        <input
          onChange={(event) => setProductId(event.target.value)}
          required
          type="text"
          value={productId}
        />
      </label>
      <button disabled={saving} type="submit">
        {saving ? "Creating..." : "Create Bundle"}
      </button>
      {message ? <p style={{ color: "#047857" }}>{message}</p> : null}
      {error ? <p role="alert" style={{ color: "#b91c1c" }}>{error}</p> : null}
    </form>
  );
}
