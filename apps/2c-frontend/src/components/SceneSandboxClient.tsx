"use client";

import { useMemo, useState } from "react";
import type { BundleDto, ProductDto, SceneDetailDto } from "@startup-setup-commerce/sandbox-contract";
import { formatGbp } from "@/lib/money";
import { ProductPicker } from "./ProductPicker";
import { PurchaseIntentForm, type PurchaseIntentItem } from "./PurchaseIntentForm";
import { SceneHotspotMap } from "./SceneHotspotMap";

interface SceneSandboxClientProps {
  scene: SceneDetailDto;
}

export function SceneSandboxClient({ scene }: SceneSandboxClientProps) {
  const [selectedHotspotId, setSelectedHotspotId] = useState<string | null>(
    scene.hotspots[0]?.id ?? null,
  );
  const [items, setItems] = useState<PurchaseIntentItem[]>([]);
  const [submittedOrderNumber, setSubmittedOrderNumber] = useState<string | null>(null);

  const selectedHotspot = useMemo(
    () => scene.hotspots.find((hotspot) => hotspot.id === selectedHotspotId) ?? scene.hotspots[0],
    [scene.hotspots, selectedHotspotId],
  );
  const totalPence = items.reduce(
    (total, item) => total + (item.product.displayPricePence ?? 0) * item.quantity,
    0,
  );

  function addProduct(product: ProductDto, quantity = 1) {
    if (product.status !== "active" || product.displayPricePence === null) {
      return;
    }

    setSubmittedOrderNumber(null);
    setItems((currentItems) => {
      const existingItem = currentItems.find((item) => item.product.id === product.id);

      if (existingItem) {
        return currentItems.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item,
        );
      }

      return [...currentItems, { product, quantity }];
    });
  }

  function addBundle(bundle: BundleDto) {
    bundle.products.forEach((product) => {
      addProduct(product, product.quantity);
    });
  }

  return (
    <main style={{ margin: "0 auto", maxWidth: "1120px", padding: "32px 20px" }}>
      <p>
        <a href="/">← Back to scenes</a>
      </p>
      <header>
        <p>Scene sandbox</p>
        <h1>{scene.title}</h1>
        <p>{scene.description}</p>
      </header>

      <section
        aria-label="Scene browser"
        style={{
          display: "grid",
          gap: "24px",
          gridTemplateColumns: "minmax(0, 1.4fr) minmax(280px, 0.8fr)",
        }}
      >
        <SceneHotspotMap
          hotspots={scene.hotspots}
          imageUrl={scene.imageUrl}
          onSelectHotspot={setSelectedHotspotId}
          selectedHotspotId={selectedHotspot?.id ?? null}
        />

        <aside>
          <h2>{selectedHotspot?.title ?? "No hotspot selected"}</h2>
          {selectedHotspot ? <p>{selectedHotspot.description}</p> : null}
          <ProductPicker products={selectedHotspot?.products ?? []} onAddProduct={addProduct} />
        </aside>
      </section>

      <section aria-label="Bundles">
        <h2>Starter bundles</h2>
        {scene.bundles.length === 0 ? (
          <p>No bundles are configured for this scene yet.</p>
        ) : (
          scene.bundles.map((bundle) => (
            <article
              key={bundle.id}
              style={{
                border: "1px solid #d4d4d8",
                borderRadius: "12px",
                marginBlockEnd: "12px",
                padding: "16px",
              }}
            >
              <h3>{bundle.title}</h3>
              <p>{bundle.description}</p>
              <ul>
                {bundle.products.map((product) => (
                  <li key={product.id}>
                    {product.quantity} × {product.displayNameEn} —{" "}
                    {formatGbp(product.displayPricePence)}
                  </li>
                ))}
              </ul>
              <button onClick={() => addBundle(bundle)} type="button">
                Add active priced bundle items
              </button>
            </article>
          ))
        )}
      </section>

      <section aria-label="Current setup">
        <h2>Current setup</h2>
        {items.length === 0 ? (
          <p>Add a product or starter bundle to build a purchase intent.</p>
        ) : (
          <>
            <ul>
              {items.map((item) => (
                <li key={item.product.id}>
                  {item.quantity} × {item.product.displayNameEn} —{" "}
                  {formatGbp((item.product.displayPricePence ?? 0) * item.quantity)}
                </li>
              ))}
            </ul>
            <p>Total: {formatGbp(totalPence)}</p>
          </>
        )}

        <PurchaseIntentForm items={items} onSubmitted={setSubmittedOrderNumber} />

        {submittedOrderNumber ? (
          <p role="status">
            Purchase intent submitted. Mock order: {submittedOrderNumber}. No payment was taken.
          </p>
        ) : null}
      </section>
    </main>
  );
}
