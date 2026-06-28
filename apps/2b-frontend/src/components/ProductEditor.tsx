"use client";

import { useState } from "react";
import {
  SUPPLIER_CONFIDENCES,
  type AdminProductDto,
  type SupplierConfidence,
  type UpdateProductInput,
} from "@startup-setup-commerce/sandbox-contract";

interface ProductEditorProps {
  product: AdminProductDto;
  onSave: (input: UpdateProductInput) => void | Promise<void>;
}

type TextFieldName =
  | "displayNameEn"
  | "shortDescription"
  | "recommendationReason"
  | "procurementPlatform"
  | "procurementSourceName"
  | "procurementUrl"
  | "supplierMoq"
  | "supplierShipFrom"
  | "supplierNotes"
  | "ukReferencePlatform"
  | "ukReferenceUrl"
  | "curationReason"
  | "internalConclusion"
  | "frontendTitle"
  | "frontendSubtitle"
  | "sceneFitDescription"
  | "problemSolved"
  | "audienceFit"
  | "audienceMisfit"
  | "setupRole"
  | "detailDescription"
  | "aiProductCopyDraft"
  | "aiCurationDraft"
  | "faqDraft";

type MoneyFieldName = "displayPricePence" | "estimatedCostPence" | "ukReferencePricePence";

type ProductEditorState = Record<TextFieldName, string> &
  Record<MoneyFieldName, string> & {
    supplierConfidence: SupplierConfidence;
  };

const singleLineFields: Array<{ name: TextFieldName; label: string; nullable: boolean }> = [
  { name: "displayNameEn", label: "Display name", nullable: false },
  { name: "shortDescription", label: "Short description", nullable: false },
  { name: "recommendationReason", label: "Recommendation reason", nullable: false },
  { name: "procurementPlatform", label: "Procurement platform", nullable: true },
  { name: "procurementSourceName", label: "Procurement source name", nullable: true },
  { name: "procurementUrl", label: "Procurement URL", nullable: true },
  { name: "supplierMoq", label: "Supplier MOQ", nullable: true },
  { name: "supplierShipFrom", label: "Supplier ship from", nullable: true },
  { name: "ukReferencePlatform", label: "UK reference platform", nullable: true },
  { name: "ukReferenceUrl", label: "UK reference URL", nullable: true },
  { name: "frontendTitle", label: "Frontend title", nullable: true },
  { name: "frontendSubtitle", label: "Frontend subtitle", nullable: true },
  { name: "setupRole", label: "Setup role", nullable: true },
];

const longTextFields: Array<{ name: TextFieldName; label: string; nullable: boolean }> = [
  { name: "supplierNotes", label: "Supplier notes", nullable: true },
  { name: "curationReason", label: "Curation reason", nullable: true },
  { name: "internalConclusion", label: "Internal conclusion", nullable: true },
  { name: "sceneFitDescription", label: "Scene fit description", nullable: true },
  { name: "problemSolved", label: "Problem solved", nullable: true },
  { name: "audienceFit", label: "Audience fit", nullable: true },
  { name: "audienceMisfit", label: "Audience misfit", nullable: true },
  { name: "detailDescription", label: "Detail description", nullable: true },
  { name: "aiProductCopyDraft", label: "AI product copy draft", nullable: true },
  { name: "aiCurationDraft", label: "AI curation draft", nullable: true },
  { name: "faqDraft", label: "FAQ draft", nullable: true },
];

const moneyFields: Array<{ name: MoneyFieldName; label: string }> = [
  { name: "displayPricePence", label: "Display price (£)" },
  { name: "estimatedCostPence", label: "Estimated cost (£)" },
  { name: "ukReferencePricePence", label: "UK reference price (£)" },
];

export function ProductEditor({ product, onSave }: ProductEditorProps) {
  const [form, setForm] = useState<ProductEditorState>(() => productToState(product));
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    try {
      await onSave(stateToInput(form));
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Product could not be saved.");
    }
  }

  function setField(name: keyof ProductEditorState, value: string) {
    setForm((currentForm) => ({
      ...currentForm,
      [name]: value,
    }));
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: "grid", gap: "18px" }}>
      <section style={sectionStyle}>
        <h2>Core copy</h2>
        <div style={gridStyle}>
          {singleLineFields.map((field) => (
            <label key={field.name} style={labelStyle}>
              {field.label}
              <input
                onChange={(event) => setField(field.name, event.target.value)}
                value={form[field.name]}
              />
            </label>
          ))}
        </div>
      </section>

      <section style={sectionStyle}>
        <h2>Commercials</h2>
        <div style={gridStyle}>
          {moneyFields.map((field) => (
            <label key={field.name} style={labelStyle}>
              {field.label}
              <input
                inputMode="decimal"
                onChange={(event) => setField(field.name, event.target.value)}
                placeholder="0.00"
                value={form[field.name]}
              />
            </label>
          ))}

          <label style={labelStyle}>
            Supplier confidence
            <select
              onChange={(event) =>
                setForm((currentForm) => ({
                  ...currentForm,
                  supplierConfidence: event.target.value as SupplierConfidence,
                }))
              }
              value={form.supplierConfidence}
            >
              {SUPPLIER_CONFIDENCES.map((confidence) => (
                <option key={confidence} value={confidence}>
                  {confidence}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      <section style={sectionStyle}>
        <h2>Judgment and generated drafts</h2>
        <div style={{ display: "grid", gap: "12px" }}>
          {longTextFields.map((field) => (
            <label key={field.name} style={labelStyle}>
              {field.label}
              <textarea
                onChange={(event) => setField(field.name, event.target.value)}
                rows={field.name.startsWith("ai") || field.name === "faqDraft" ? 8 : 4}
                value={form[field.name]}
              />
            </label>
          ))}
        </div>
      </section>

      <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
        <button type="submit">Save product</button>
        {errorMessage ? <p role="alert">{errorMessage}</p> : null}
      </div>
    </form>
  );
}

function productToState(product: AdminProductDto): ProductEditorState {
  return {
    displayNameEn: product.displayNameEn,
    shortDescription: product.shortDescription,
    recommendationReason: product.recommendationReason,
    displayPricePence: penceToPounds(product.displayPricePence),
    estimatedCostPence: penceToPounds(product.estimatedCostPence),
    procurementPlatform: product.procurementPlatform ?? "",
    procurementSourceName: product.procurementSourceName ?? "",
    procurementUrl: product.procurementUrl ?? "",
    supplierConfidence: product.supplierConfidence,
    supplierMoq: product.supplierMoq ?? "",
    supplierShipFrom: product.supplierShipFrom ?? "",
    supplierNotes: product.supplierNotes ?? "",
    ukReferencePricePence: penceToPounds(product.ukReferencePricePence),
    ukReferencePlatform: product.ukReferencePlatform ?? "",
    ukReferenceUrl: product.ukReferenceUrl ?? "",
    curationReason: product.curationReason ?? "",
    internalConclusion: product.internalConclusion ?? "",
    frontendTitle: product.frontendTitle ?? "",
    frontendSubtitle: product.frontendSubtitle ?? "",
    sceneFitDescription: product.sceneFitDescription ?? "",
    problemSolved: product.problemSolved ?? "",
    audienceFit: product.audienceFit ?? "",
    audienceMisfit: product.audienceMisfit ?? "",
    setupRole: product.setupRole ?? "",
    detailDescription: product.detailDescription ?? "",
    aiProductCopyDraft: product.aiProductCopyDraft ?? "",
    aiCurationDraft: product.aiCurationDraft ?? "",
    faqDraft: product.faqDraft ?? "",
  };
}

function stateToInput(form: ProductEditorState): UpdateProductInput {
  return {
    displayNameEn: form.displayNameEn,
    shortDescription: form.shortDescription,
    recommendationReason: form.recommendationReason,
    displayPricePence: poundsToPence(form.displayPricePence, "Display price"),
    estimatedCostPence: poundsToPence(form.estimatedCostPence, "Estimated cost"),
    procurementPlatform: optionalText(form.procurementPlatform),
    procurementSourceName: optionalText(form.procurementSourceName),
    procurementUrl: optionalText(form.procurementUrl),
    supplierConfidence: form.supplierConfidence,
    supplierMoq: optionalText(form.supplierMoq),
    supplierShipFrom: optionalText(form.supplierShipFrom),
    supplierNotes: optionalText(form.supplierNotes),
    ukReferencePricePence: poundsToPence(form.ukReferencePricePence, "UK reference price"),
    ukReferencePlatform: optionalText(form.ukReferencePlatform),
    ukReferenceUrl: optionalText(form.ukReferenceUrl),
    curationReason: optionalText(form.curationReason),
    internalConclusion: optionalText(form.internalConclusion),
    frontendTitle: optionalText(form.frontendTitle),
    frontendSubtitle: optionalText(form.frontendSubtitle),
    sceneFitDescription: optionalText(form.sceneFitDescription),
    problemSolved: optionalText(form.problemSolved),
    audienceFit: optionalText(form.audienceFit),
    audienceMisfit: optionalText(form.audienceMisfit),
    setupRole: optionalText(form.setupRole),
    detailDescription: optionalText(form.detailDescription),
    aiProductCopyDraft: optionalText(form.aiProductCopyDraft),
    aiCurationDraft: optionalText(form.aiCurationDraft),
    faqDraft: optionalText(form.faqDraft),
  };
}

function penceToPounds(pence: number | null): string {
  return pence === null ? "" : (pence / 100).toFixed(2);
}

function poundsToPence(value: string, label: string): number | null {
  const trimmedValue = value.trim();

  if (!trimmedValue) {
    return null;
  }

  const pounds = Number(trimmedValue.replace(/[£,]/g, ""));

  if (!Number.isFinite(pounds)) {
    throw new Error(`${label} must be a valid pounds amount.`);
  }

  return Math.round(pounds * 100);
}

function optionalText(value: string): string | null {
  const trimmedValue = value.trim();

  return trimmedValue ? trimmedValue : null;
}

const sectionStyle = {
  border: "1px solid #d4d4d8",
  borderRadius: "14px",
  display: "grid",
  gap: "12px",
  padding: "18px",
} satisfies React.CSSProperties;

const gridStyle = {
  display: "grid",
  gap: "12px",
  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
} satisfies React.CSSProperties;

const labelStyle = {
  display: "grid",
  gap: "6px",
} satisfies React.CSSProperties;
