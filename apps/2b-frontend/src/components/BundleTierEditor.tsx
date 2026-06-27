"use client";

import { useMemo, useState, type CSSProperties, type FormEvent } from "react";
import type {
  AdminBundleDto,
  AdminProductDto,
  BundleTier,
  UpdateBundleInput,
} from "@startup-setup-commerce/sandbox-contract";
import { updateBundle } from "@/lib/api";
import { formatGbp } from "@/lib/money";

interface BundleTierEditorProps {
  bundles: AdminBundleDto[];
  products: AdminProductDto[];
}

interface BundleProductForm {
  productId: string;
  quantity: string;
  purchaseOrder: string;
}

const tierLabels: Array<{ tier: BundleTier; label: string }> = [
  { tier: "starter", label: "Starter" },
  { tier: "balanced", label: "Balanced" },
  { tier: "pro", label: "Pro" },
];

export function BundleTierEditor({ bundles, products }: BundleTierEditorProps) {
  const [currentBundles, setCurrentBundles] = useState(bundles);
  const [bundleForms, setBundleForms] = useState(() =>
    Object.fromEntries(bundles.map((bundle) => [bundle.id, bundleToForm(bundle, products)])),
  );
  const [savingBundleId, setSavingBundleId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const productsById = useMemo(
    () => new Map(products.map((product) => [product.id, product])),
    [products],
  );

  function setBundleProductField(
    bundleId: string,
    productIndex: number,
    field: keyof BundleProductForm,
    value: string,
  ) {
    setBundleForms((currentForms) => ({
      ...currentForms,
      [bundleId]: currentForms[bundleId].map((productForm, index) =>
        index === productIndex ? { ...productForm, [field]: value } : productForm,
      ),
    }));
  }

  function addBundleProduct(bundleId: string) {
    setBundleForms((currentForms) => ({
      ...currentForms,
      [bundleId]: [
        ...currentForms[bundleId],
        {
          productId: products[0]?.id ?? "",
          quantity: "1",
          purchaseOrder: String(currentForms[bundleId].length + 1),
        },
      ],
    }));
  }

  function removeBundleProduct(bundleId: string, productIndex: number) {
    setBundleForms((currentForms) => ({
      ...currentForms,
      [bundleId]: currentForms[bundleId].filter((_, index) => index !== productIndex),
    }));
  }

  async function handleSave(bundle: AdminBundleDto, event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSavingBundleId(bundle.id);
    setMessage(null);
    setErrorMessage(null);

    try {
      const input: UpdateBundleInput = {
        products: formToBundleProducts(bundleForms[bundle.id] ?? []),
      };
      const updatedBundle = await updateBundle(bundle.id, input);

      setCurrentBundles((current) =>
        current.map((currentBundle) =>
          currentBundle.id === updatedBundle.id ? updatedBundle : currentBundle,
        ),
      );
      setBundleForms((currentForms) => ({
        ...currentForms,
        [updatedBundle.id]: bundleToForm(updatedBundle, products),
      }));
      setMessage(`${updatedBundle.title} saved.`);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Bundle could not be saved.");
    } finally {
      setSavingBundleId(null);
    }
  }

  return (
    <div style={{ display: "grid", gap: "18px" }}>
      {message ? <p role="status">{message}</p> : null}
      {errorMessage ? <p role="alert">{errorMessage}</p> : null}

      {tierLabels.map(({ tier, label }) => {
        const tierBundles = currentBundles.filter((bundle) => bundle.tier === tier);

        return (
          <section key={tier} style={sectionStyle}>
            <h2>{label}</h2>
            {tierBundles.length === 0 ? (
              <p>No {label.toLowerCase()} bundles yet.</p>
            ) : (
              <div style={{ display: "grid", gap: "14px" }}>
                {tierBundles.map((bundle) => {
                  const formProducts = bundleForms[bundle.id] ?? [];

                  return (
                    <form
                      key={bundle.id}
                      onSubmit={(event) => void handleSave(bundle, event)}
                      style={bundleCardStyle}
                    >
                      <header>
                        <h3>{bundle.title}</h3>
                        <p>{bundle.description}</p>
                        <p>
                          Total display price:{" "}
                          <strong>{formatGbp(calculateBundleTotal(formProducts, productsById))}</strong>
                        </p>
                      </header>

                      <div style={{ display: "grid", gap: "12px" }}>
                        {formProducts.map((productForm, index) => (
                          <div key={`${bundle.id}-${index}`} style={productRowStyle}>
                            <label style={labelStyle}>
                              Product
                              <select
                                onChange={(event) =>
                                  setBundleProductField(
                                    bundle.id,
                                    index,
                                    "productId",
                                    event.target.value,
                                  )
                                }
                                value={productForm.productId}
                              >
                                {products.map((product) => (
                                  <option key={product.id} value={product.id}>
                                    {product.displayNameEn}
                                  </option>
                                ))}
                              </select>
                            </label>

                            <label style={labelStyle}>
                              Quantity
                              <input
                                inputMode="numeric"
                                min="1"
                                onChange={(event) =>
                                  setBundleProductField(
                                    bundle.id,
                                    index,
                                    "quantity",
                                    event.target.value,
                                  )
                                }
                                type="number"
                                value={productForm.quantity}
                              />
                            </label>

                            <label style={labelStyle}>
                              Purchase order
                              <input
                                inputMode="numeric"
                                min="0"
                                onChange={(event) =>
                                  setBundleProductField(
                                    bundle.id,
                                    index,
                                    "purchaseOrder",
                                    event.target.value,
                                  )
                                }
                                type="number"
                                value={productForm.purchaseOrder}
                              />
                            </label>

                            <button
                              onClick={() => removeBundleProduct(bundle.id, index)}
                              type="button"
                            >
                              Remove
                            </button>
                          </div>
                        ))}
                      </div>

                      <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
                        <button
                          disabled={products.length === 0}
                          onClick={() => addBundleProduct(bundle.id)}
                          type="button"
                        >
                          Add product
                        </button>
                        <button disabled={savingBundleId === bundle.id} type="submit">
                          Save bundle
                        </button>
                      </div>
                    </form>
                  );
                })}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}

function bundleToForm(
  bundle: AdminBundleDto,
  products: AdminProductDto[],
): BundleProductForm[] {
  if (bundle.products.length === 0 && products[0]) {
    return [{ productId: products[0].id, quantity: "1", purchaseOrder: "1" }];
  }

  return bundle.products.map((product) => ({
    productId: product.id,
    quantity: String(product.quantity),
    purchaseOrder: String(product.purchaseOrder),
  }));
}

function formToBundleProducts(formProducts: BundleProductForm[]) {
  return formProducts
    .filter((productForm) => productForm.productId)
    .map((productForm, index) => ({
      productId: productForm.productId,
      quantity: parseInteger(productForm.quantity, "Quantity"),
      purchaseOrder: productForm.purchaseOrder.trim()
        ? parseInteger(productForm.purchaseOrder, "Purchase order")
        : index + 1,
    }));
}

function calculateBundleTotal(
  formProducts: BundleProductForm[],
  productsById: Map<string, AdminProductDto>,
): number {
  return formProducts.reduce((total, productForm) => {
    const product = productsById.get(productForm.productId);
    const quantity = Number(productForm.quantity);

    if (!product?.displayPricePence || !Number.isFinite(quantity)) {
      return total;
    }

    return total + product.displayPricePence * quantity;
  }, 0);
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
  gap: "12px",
  padding: "18px",
} satisfies CSSProperties;

const bundleCardStyle = {
  border: "1px solid #e4e4e7",
  borderRadius: "12px",
  display: "grid",
  gap: "14px",
  padding: "16px",
} satisfies CSSProperties;

const productRowStyle = {
  alignItems: "end",
  display: "grid",
  gap: "10px",
  gridTemplateColumns: "minmax(220px, 1fr) minmax(120px, 160px) minmax(140px, 180px) auto",
} satisfies CSSProperties;

const labelStyle = {
  display: "grid",
  gap: "6px",
} satisfies CSSProperties;
