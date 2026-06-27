import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { submitPurchaseIntent } from "@/lib/api";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ProductDetailClient } from "../ProductDetailClient";
import { createMockOrder, createProductDetail } from "./fixtures";

vi.mock("@/lib/api", () => ({
  submitPurchaseIntent: vi.fn(),
}));

describe("ProductDetailClient", () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("renders alternatives and submits a no-payment purchase intent", async () => {
    const user = userEvent.setup();
    vi.mocked(submitPurchaseIntent).mockResolvedValue(createMockOrder());

    render(<ProductDetailClient product={createProductDetail()} />);

    expect(screen.getByText("Low-profile alternative")).toBeInTheDocument();
    expect(screen.getByText("Programmer Starter")).toBeInTheDocument();
    expect(screen.getByText("Frees up desk space without losing typing comfort.")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Add to current setup" }));
    await user.click(screen.getByRole("button", { name: "Submit purchase intent" }));

    expect(await screen.findByText(/No payment was taken/i)).toBeInTheDocument();
    expect(submitPurchaseIntent).toHaveBeenCalledWith({
      items: [{ productId: "product-keyboard", quantity: 1 }],
    });
  });
});
