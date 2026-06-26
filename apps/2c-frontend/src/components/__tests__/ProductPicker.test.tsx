import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ProductPicker } from "../ProductPicker";
import type { ProductDto } from "@startup-setup-commerce/sandbox-contract";

const createProduct = (overrides: Partial<ProductDto> = {}): ProductDto => ({
  id: "product-keyboard",
  slug: "compact-mechanical-keyboard",
  name: "紧凑机械键盘",
  displayNameEn: "Compact Mechanical Keyboard",
  imageUrl: "https://images.unsplash.com/photo-1587829741301-dc798b83add3",
  shortDescription: "Small-footprint keyboard for compact desks.",
  recommendationReason: "Creates the strongest perceived upgrade for a programmer desk.",
  displayPricePence: 4999,
  estimatedCostPence: 1800,
  procurementPlatform: "1688",
  procurementSourceName: "Example 1688 keyboard supplier",
  procurementUrl: "https://example.com/procurement/keyboard",
  ukReferencePricePence: 7999,
  status: "active",
  notes: "Seed item for business sandbox.",
  ...overrides,
});

describe("ProductPicker", () => {
  afterEach(() => {
    cleanup();
  });

  it("calls onAddProduct with the active priced product when clicking Add Keyboard", async () => {
    const user = userEvent.setup();
    const keyboard = createProduct();
    const onAddProduct = vi.fn();

    render(<ProductPicker products={[keyboard]} onAddProduct={onAddProduct} />);

    await user.click(screen.getByRole("button", { name: "Add Compact Mechanical Keyboard" }));

    expect(onAddProduct).toHaveBeenCalledWith(keyboard);
  });

  it("shows Price pending and disables the add button for a null-price product", () => {
    const monitorLight = createProduct({
      id: "product-monitor-light",
      slug: "monitor-light-bar",
      name: "显示器挂灯",
      displayNameEn: "Monitor Light Bar",
      displayPricePence: null,
      estimatedCostPence: null,
      status: "missing_price",
    });

    render(<ProductPicker products={[monitorLight]} onAddProduct={vi.fn()} />);

    expect(screen.getAllByText("Price pending").length).toBeGreaterThan(0);
    expect(
      screen.getByRole("button", { name: "Price pending Monitor Light Bar" }),
    ).toBeDisabled();
  });
});
