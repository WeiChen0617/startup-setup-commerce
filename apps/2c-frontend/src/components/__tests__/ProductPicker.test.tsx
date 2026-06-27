import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ProductPicker } from "../ProductPicker";
import { createPublicProduct } from "./fixtures";

describe("ProductPicker", () => {
  afterEach(() => {
    cleanup();
  });

  it("calls onAddProduct with the active priced product when clicking Add Keyboard", async () => {
    const user = userEvent.setup();
    const keyboard = createPublicProduct();
    const onAddProduct = vi.fn();

    render(<ProductPicker products={[keyboard]} onAddProduct={onAddProduct} />);

    await user.click(screen.getByRole("button", { name: "Add Compact Mechanical Keyboard" }));

    expect(onAddProduct).toHaveBeenCalledWith(keyboard);
  });

  it("shows public copy fields and links to the product detail page", () => {
    const keyboard = createPublicProduct();

    render(<ProductPicker products={[keyboard]} onAddProduct={vi.fn()} />);

    expect(screen.getByText("Tiny keyboard, bigger desk")).toBeInTheDocument();
    expect(screen.getByText("A compact anchor for focused coding sessions.")).toBeInTheDocument();
    expect(screen.getByText("Works well in a small remote-work desk setup.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "View details" })).toHaveAttribute(
      "href",
      "/products/compact-mechanical-keyboard",
    );
  });

  it("shows Price pending and disables the add button for a null-price product", () => {
    const monitorLight = createPublicProduct({
      id: "product-monitor-light",
      slug: "monitor-light-bar",
      name: "显示器挂灯",
      displayNameEn: "Monitor Light Bar",
      displayPricePence: null,
      status: "missing_price",
    });

    render(<ProductPicker products={[monitorLight]} onAddProduct={vi.fn()} />);

    expect(screen.getAllByText("Price pending").length).toBeGreaterThan(0);
    expect(
      screen.getByRole("button", { name: "Price pending Monitor Light Bar" }),
    ).toBeDisabled();
  });
});
