import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ProductStatusActions } from "../ProductStatusActions";

describe("ProductStatusActions", () => {
  afterEach(() => {
    cleanup();
  });

  it("calls onPublish once when publishing to 2C", async () => {
    const user = userEvent.setup();
    const onPublish = vi.fn();

    render(
      <ProductStatusActions
        disabled={false}
        onApprove={vi.fn()}
        onPublish={onPublish}
        onReject={vi.fn()}
        onSetMissingPrice={vi.fn()}
        onSetUnavailable={vi.fn()}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Publish to 2C" }));

    expect(onPublish).toHaveBeenCalledTimes(1);
  });

  it("requires a rejection reason before rejecting", async () => {
    const user = userEvent.setup();
    const onReject = vi.fn();

    render(
      <ProductStatusActions
        disabled={false}
        onApprove={vi.fn()}
        onPublish={vi.fn()}
        onReject={onReject}
        onSetMissingPrice={vi.fn()}
        onSetUnavailable={vi.fn()}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Reject" }));

    expect(screen.getByRole("alert")).toHaveTextContent("Enter a rejection reason.");
    expect(onReject).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText("Rejection reason"), "Supplier risk is too high.");
    await user.click(screen.getByRole("button", { name: "Reject" }));

    expect(onReject).toHaveBeenCalledWith("Supplier risk is too high.");
  });
});
