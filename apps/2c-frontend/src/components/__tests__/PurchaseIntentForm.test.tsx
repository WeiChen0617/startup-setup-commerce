import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { submitPurchaseIntent } from "@/lib/api";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PurchaseIntentForm } from "../PurchaseIntentForm";
import { createMockOrder, createPublicProduct } from "./fixtures";

vi.mock("@/lib/api", () => ({
  submitPurchaseIntent: vi.fn(),
}));

describe("PurchaseIntentForm", () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("submits budget range, use case, and preference tags", async () => {
    const user = userEvent.setup();
    vi.mocked(submitPurchaseIntent).mockResolvedValue(createMockOrder());
    const onSubmitted = vi.fn();

    render(
      <PurchaseIntentForm
        items={[{ product: createPublicProduct(), quantity: 1 }]}
        onSubmitted={onSubmitted}
      />,
    );

    await user.selectOptions(screen.getByLabelText("Budget range"), "100-200");
    await user.selectOptions(screen.getByLabelText("Use case"), "gaming");
    await user.click(screen.getByRole("checkbox", { name: "quiet typing" }));
    await user.click(screen.getByRole("button", { name: "Submit purchase intent" }));

    expect(submitPurchaseIntent).toHaveBeenCalledWith({
      budgetRange: "100-200",
      useCase: "gaming",
      preferenceTags: ["quiet typing"],
      items: [{ productId: "product-keyboard", quantity: 1 }],
    });
    expect(onSubmitted).toHaveBeenCalledWith("MOCK-001");
  });
});
