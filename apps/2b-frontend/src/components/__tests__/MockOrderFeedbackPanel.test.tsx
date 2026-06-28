import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { updateMockOrderFeedback } from "@/lib/api";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MockOrderFeedbackPanel } from "../MockOrderFeedbackPanel";
import { createMockOrder } from "./fixtures";

vi.mock("@/lib/api", () => ({
  updateMockOrderFeedback: vi.fn(),
  updateMockOrderStatus: vi.fn(),
}));

describe("MockOrderFeedbackPanel", () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("shows buyer context, status controls, and feedback fields", () => {
    render(<MockOrderFeedbackPanel initialOrders={[createMockOrder()]} />);

    expect(screen.getByText("Budget: £100-£200")).toBeInTheDocument();
    expect(screen.getByText("Use case: Home office")).toBeInTheDocument();
    expect(screen.getByText("Tags: calm, compact")).toBeInTheDocument();
    expect(screen.getByLabelText("Operator note")).toBeInTheDocument();
    expect(screen.getByLabelText("Operator conclusion")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Update status" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Save feedback" })).toBeInTheDocument();
  });

  it("sends empty feedback fields so operators can clear prior notes", async () => {
    const user = userEvent.setup();
    vi.mocked(updateMockOrderFeedback).mockResolvedValue(
      createMockOrder({ operatorNote: null }),
    );

    render(<MockOrderFeedbackPanel initialOrders={[createMockOrder()]} />);

    await user.clear(screen.getByLabelText("Operator note"));
    await user.click(screen.getByRole("button", { name: "Save feedback" }));

    expect(updateMockOrderFeedback).toHaveBeenCalledWith("order-1", {
      operatorNote: "",
      operatorConclusion: "Likely suitable.",
    });
  });
});
