import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { OrderStatusForm } from "../OrderStatusForm";

describe("OrderStatusForm", () => {
  afterEach(() => {
    cleanup();
  });

  it("submits the selected status and internal note", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(<OrderStatusForm initialStatus="submitted" onSubmit={onSubmit} />);

    await user.selectOptions(screen.getByLabelText("Status"), "reviewing");
    await user.type(
      screen.getByLabelText("Internal note"),
      "Checking procurement manually.",
    );
    await user.click(screen.getByRole("button", { name: "Update status" }));

    expect(onSubmit).toHaveBeenCalledWith({
      status: "reviewing",
      internalNote: "Checking procurement manually.",
    });
  });
});
