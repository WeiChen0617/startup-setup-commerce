"use client";

import { useState, type CSSProperties, type FormEvent } from "react";
import {
  ASSET_USAGES,
  type AssetOwnerType,
  type AssetUsage,
  type SandboxAssetDto,
} from "@startup-setup-commerce/sandbox-contract";
import { createAsset, deleteAsset, updateAsset } from "@/lib/api";

interface AssetUrlEditorProps {
  ownerType: AssetOwnerType;
  ownerId: string;
  initialAssets: SandboxAssetDto[];
}

interface AssetFormState {
  usage: AssetUsage;
  url: string;
  notes: string;
  sortOrder: string;
}

export function AssetUrlEditor({
  ownerType,
  ownerId,
  initialAssets,
}: AssetUrlEditorProps) {
  const [assets, setAssets] = useState(initialAssets);
  const [assetForms, setAssetForms] = useState(() =>
    Object.fromEntries(initialAssets.map((asset) => [asset.id, assetToForm(asset)])),
  );
  const [createForm, setCreateForm] = useState<AssetFormState>({
    usage: "product_image",
    url: "",
    notes: "",
    sortOrder: "1",
  });
  const [savingAssetId, setSavingAssetId] = useState<string | null>(null);
  const [deletingAssetId, setDeletingAssetId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  function setCreateField(field: keyof AssetFormState, value: string) {
    setCreateForm((currentForm) => ({ ...currentForm, [field]: value }));
  }

  function setAssetField(assetId: string, field: keyof AssetFormState, value: string) {
    setAssetForms((currentForms) => ({
      ...currentForms,
      [assetId]: {
        ...currentForms[assetId],
        [field]: value,
      },
    }));
  }

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCreating(true);
    setMessage(null);
    setErrorMessage(null);

    try {
      const createdAsset = await createAsset({
        ownerType,
        ownerId,
        usage: createForm.usage,
        url: createForm.url.trim(),
        notes: optionalText(createForm.notes) ?? undefined,
        sortOrder: parseInteger(createForm.sortOrder, "Sort order"),
      });

      setAssets((currentAssets) => [...currentAssets, createdAsset]);
      setAssetForms((currentForms) => ({
        ...currentForms,
        [createdAsset.id]: assetToForm(createdAsset),
      }));
      setCreateForm({
        usage: "product_image",
        url: "",
        notes: "",
        sortOrder: String(assets.length + 2),
      });
      setMessage("Asset created.");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Asset could not be created.");
    } finally {
      setCreating(false);
    }
  }

  async function handleUpdate(assetId: string) {
    setSavingAssetId(assetId);
    setMessage(null);
    setErrorMessage(null);

    try {
      const form = assetForms[assetId];
      const updatedAsset = await updateAsset(assetId, {
        ownerType,
        ownerId,
        usage: form.usage,
        url: form.url.trim(),
        notes: optionalText(form.notes),
        sortOrder: parseInteger(form.sortOrder, "Sort order"),
      });

      setAssets((currentAssets) =>
        currentAssets.map((asset) => (asset.id === assetId ? updatedAsset : asset)),
      );
      setAssetForms((currentForms) => ({
        ...currentForms,
        [assetId]: assetToForm(updatedAsset),
      }));
      setMessage("Asset saved.");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Asset could not be saved.");
    } finally {
      setSavingAssetId(null);
    }
  }

  async function handleDelete(assetId: string) {
    setDeletingAssetId(assetId);
    setMessage(null);
    setErrorMessage(null);

    try {
      await deleteAsset(assetId);
      setAssets((currentAssets) => currentAssets.filter((asset) => asset.id !== assetId));
      setAssetForms((currentForms) => {
        const nextForms = { ...currentForms };
        delete nextForms[assetId];

        return nextForms;
      });
      setMessage("Asset deleted.");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Asset could not be deleted.");
    } finally {
      setDeletingAssetId(null);
    }
  }

  return (
    <section style={sectionStyle}>
      <header>
        <h2>URL assets</h2>
        <p>
          Owner: {ownerType} · {ownerId}
        </p>
      </header>

      {message ? <p role="status">{message}</p> : null}
      {errorMessage ? <p role="alert">{errorMessage}</p> : null}

      <form onSubmit={handleCreate} style={formStyle}>
        <h3>Create URL asset</h3>
        <div style={gridStyle}>
          <label style={labelStyle}>
            Usage
            <select
              onChange={(event) => setCreateField("usage", event.target.value as AssetUsage)}
              value={createForm.usage}
            >
              {ASSET_USAGES.map((usage) => (
                <option key={usage} value={usage}>
                  {usage}
                </option>
              ))}
            </select>
          </label>

          <label style={labelStyle}>
            Asset URL
            <input
              onChange={(event) => setCreateField("url", event.target.value)}
              required
              type="url"
              value={createForm.url}
            />
          </label>

          <label style={labelStyle}>
            Sort order
            <input
              inputMode="numeric"
              onChange={(event) => setCreateField("sortOrder", event.target.value)}
              type="number"
              value={createForm.sortOrder}
            />
          </label>
        </div>

        <label style={labelStyle}>
          Notes
          <textarea
            onChange={(event) => setCreateField("notes", event.target.value)}
            rows={3}
            value={createForm.notes}
          />
        </label>

        <button disabled={creating} type="submit">
          Create asset
        </button>
      </form>

      <div style={{ display: "grid", gap: "12px" }}>
        {assets.length === 0 ? (
          <p>No URL assets have been added yet.</p>
        ) : (
          assets.map((asset) => {
            const form = assetForms[asset.id] ?? assetToForm(asset);

            return (
              <article key={asset.id} style={cardStyle}>
                <div style={gridStyle}>
                  <label style={labelStyle}>
                    Existing usage
                    <select
                      onChange={(event) =>
                        setAssetField(asset.id, "usage", event.target.value as AssetUsage)
                      }
                      value={form.usage}
                    >
                      {ASSET_USAGES.map((usage) => (
                        <option key={usage} value={usage}>
                          {usage}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label style={labelStyle}>
                    Existing URL
                    <input
                      onChange={(event) => setAssetField(asset.id, "url", event.target.value)}
                      type="url"
                      value={form.url}
                    />
                  </label>

                  <label style={labelStyle}>
                    Existing sort order
                    <input
                      inputMode="numeric"
                      onChange={(event) =>
                        setAssetField(asset.id, "sortOrder", event.target.value)
                      }
                      type="number"
                      value={form.sortOrder}
                    />
                  </label>
                </div>

                <label style={labelStyle}>
                  Existing notes
                  <textarea
                    onChange={(event) => setAssetField(asset.id, "notes", event.target.value)}
                    rows={3}
                    value={form.notes}
                  />
                </label>

                <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
                  <button
                    disabled={savingAssetId === asset.id}
                    onClick={() => void handleUpdate(asset.id)}
                    type="button"
                  >
                    Save asset
                  </button>
                  <button
                    disabled={deletingAssetId === asset.id}
                    onClick={() => void handleDelete(asset.id)}
                    type="button"
                  >
                    Delete asset
                  </button>
                </div>
              </article>
            );
          })
        )}
      </div>
    </section>
  );
}

function assetToForm(asset: SandboxAssetDto): AssetFormState {
  return {
    usage: asset.usage,
    url: asset.url,
    notes: asset.notes ?? "",
    sortOrder: String(asset.sortOrder),
  };
}

function optionalText(value: string): string | null {
  const trimmedValue = value.trim();

  return trimmedValue ? trimmedValue : null;
}

function parseInteger(value: string, label: string): number {
  const parsedValue = Number.parseInt(value, 10);

  if (!Number.isFinite(parsedValue) || parsedValue < 0) {
    throw new Error(`${label} must be a valid number.`);
  }

  return parsedValue;
}

const sectionStyle = {
  border: "1px solid #d4d4d8",
  borderRadius: "14px",
  display: "grid",
  gap: "14px",
  padding: "18px",
} satisfies CSSProperties;

const formStyle = {
  border: "1px solid #e4e4e7",
  borderRadius: "12px",
  display: "grid",
  gap: "12px",
  padding: "14px",
} satisfies CSSProperties;

const cardStyle = {
  border: "1px solid #e4e4e7",
  borderRadius: "12px",
  display: "grid",
  gap: "12px",
  padding: "14px",
} satisfies CSSProperties;

const gridStyle = {
  display: "grid",
  gap: "12px",
  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
} satisfies CSSProperties;

const labelStyle = {
  display: "grid",
  gap: "6px",
} satisfies CSSProperties;
