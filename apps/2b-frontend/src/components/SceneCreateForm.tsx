"use client";

import { useState } from "react";
import { createScene } from "@/lib/api";

const scenePayload = {
  slug: "small-room-work-corner",
  title: "Small Room Work Corner",
  description: "A compact corner setup.",
  imageUrl: "https://images.unsplash.com/photo-3",
  status: "active" as const,
  sortOrder: 2,
};

export function SceneCreateForm() {
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleClick() {
    setSaving(true);
    setMessage(null);
    setError(null);

    try {
      await createScene(scenePayload);
      setMessage("Scene saved. Add hotspots before using it as a 2C flow.");
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : "Scene could not be saved.");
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
      <h2>Create test scene</h2>
      <p>Creates Small Room Work Corner.</p>
      <button disabled={saving} onClick={handleClick} type="button">
        {saving ? "Creating..." : "Create Small Room Work Corner"}
      </button>
      {message ? <p style={{ color: "#047857" }}>{message}</p> : null}
      {error ? <p role="alert" style={{ color: "#b91c1c" }}>{error}</p> : null}
    </section>
  );
}
