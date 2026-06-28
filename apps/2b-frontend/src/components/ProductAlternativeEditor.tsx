"use client";

import { useState, type CSSProperties, type FormEvent } from "react";
import type {
  AdminProductAlternativeDto,
  AdminProductDto,
  CreateProductAlternativeInput,
} from "@startup-setup-commerce/sandbox-contract";
import {
  createProductAlternative as createProductAlternativeRequest,
  deleteProductAlternative,
} from "@/lib/api";

interface ProductAlternativeEditorProps {
  currentProductId: string;
  initialAlternatives: AdminProductAlternativeDto[];
  productOptions: AdminProductDto[];
}

interface AlternativeFormState {
  alternativeProductId: string;
  reason: string;
  useCase: string;
  publicLabel: string;
  internalNote: string;
}

export function ProductAlternativeEditor({
  currentProductId,
  initialAlternatives,
  productOptions,
}: ProductAlternativeEditorProps) {
  const selectableProducts = productOptions.filter((product) => product.id !== currentProductId);
  const [alternatives, setAlternatives] = useState(initialAlternatives);
  const [form, setForm] = useState<AlternativeFormState>(() => ({
    alternativeProductId: selectableProducts[0]?.id ?? "",
    reason: "",
    useCase: "",
    publicLabel: "",
    internalNote: "",
  }));
  const [saving, setSaving] = useState(false);
  const [deletingAlternativeId, setDeletingAlternativeId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  function setField(field: keyof AlternativeFormState, value: string) {
    setForm((currentForm) => ({ ...currentForm, [field]: value }));
  }

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage(null);
    setErrorMessage(null);

    try {
      const input: CreateProductAlternativeInput = {
        sourceProductId: currentProductId,
        alternativeProductId: form.alternativeProductId,
        reason: form.reason.trim(),
        publicLabel: form.publicLabel.trim(),
        useCase: optionalText(form.useCase) ?? undefined,
        internalNote: optionalText(form.internalNote) ?? undefined,
      };
      const createdAlternative = await createProductAlternativeRequest(input);

      setAlternatives((currentAlternatives) => [...currentAlternatives, createdAlternative]);
      setForm({
        alternativeProductId: selectableProducts[0]?.id ?? "",
        reason: "",
        useCase: "",
        publicLabel: "",
        internalNote: "",
      });
      setMessage("Alternative created.");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Product alternative could not be created.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(alternativeId: string) {
    setDeletingAlternativeId(alternativeId);
    setMessage(null);
    setErrorMessage(null);

    try {
      await deleteProductAlternative(alternativeId);
      setAlternatives((currentAlternatives) =>
        currentAlternatives.filter((alternative) => alternative.id !== alternativeId),
      );
      setMessage("Alternative deleted.");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Product alternative could not be deleted.",
      );
    } finally {
      setDeletingAlternativeId(null);
    }
  }

  return (
    <section style={sectionStyle}>
      <header>
        <h2>Product alternatives</h2>
        <p>Define operator-approved substitutions and public labels for this product.</p>
      </header>

      {message ? <p role="status">{message}</p> : null}
      {errorMessage ? <p role="alert">{errorMessage}</p> : null}

      <div style={{ display: "grid", gap: "12px" }}>
        {alternatives.length === 0 ? (
          <p>No alternatives are configured for this product yet.</p>
        ) : (
          alternatives.map((alternative) => (
            <article key={alternative.id} style={cardStyle}>
              <div>
                <h3>{alternative.publicLabel}</h3>
                <p>
                  Alternative: <strong>{alternative.alternativeProduct.displayNameEn}</strong>
                </p>
                <p>{alternative.reason}</p>
                {alternative.useCase ? <p>Use case: {alternative.useCase}</p> : null}
                {alternative.internalNote ? (
                  <p>Internal note: {alternative.internalNote}</p>
                ) : null}
              </div>
              <button
                disabled={deletingAlternativeId === alternative.id}
                onClick={() => void handleDelete(alternative.id)}
                type="button"
              >
                Delete alternative
              </button>
            </article>
          ))
        )}
      </div>

      <form onSubmit={handleCreate} style={formStyle}>
        <h3>Create alternative</h3>

        <label style={labelStyle}>
          Alternative product
          <select
            onChange={(event) => setField("alternativeProductId", event.target.value)}
            required
            value={form.alternativeProductId}
          >
            {selectableProducts.map((product) => (
              <option key={product.id} value={product.id}>
                {product.displayNameEn}
              </option>
            ))}
          </select>
        </label>

        <label style={labelStyle}>
          Public label
          <input
            onChange={(event) => setField("publicLabel", event.target.value)}
            required
            value={form.publicLabel}
          />
        </label>

        <label style={labelStyle}>
          Reason
          <textarea
            onChange={(event) => setField("reason", event.target.value)}
            required
            rows={3}
            value={form.reason}
          />
        </label>

        <label style={labelStyle}>
          Use case
          <input
            onChange={(event) => setField("useCase", event.target.value)}
            value={form.useCase}
          />
        </label>

        <label style={labelStyle}>
          Internal note
          <textarea
            onChange={(event) => setField("internalNote", event.target.value)}
            rows={3}
            value={form.internalNote}
          />
        </label>

        <button disabled={saving || selectableProducts.length === 0} type="submit">
          Create alternative
        </button>
      </form>
    </section>
  );
}

function optionalText(value: string): string | null {
  const trimmedValue = value.trim();

  return trimmedValue ? trimmedValue : null;
}

const sectionStyle = {
  border: "1px solid #d4d4d8",
  borderRadius: "14px",
  display: "grid",
  gap: "14px",
  padding: "18px",
} satisfies CSSProperties;

const cardStyle = {
  alignItems: "start",
  border: "1px solid #e4e4e7",
  borderRadius: "12px",
  display: "flex",
  gap: "12px",
  justifyContent: "space-between",
  padding: "14px",
} satisfies CSSProperties;

const formStyle = {
  borderTop: "1px solid #e4e4e7",
  display: "grid",
  gap: "12px",
  paddingTop: "14px",
} satisfies CSSProperties;

const labelStyle = {
  display: "grid",
  gap: "6px",
} satisfies CSSProperties;
