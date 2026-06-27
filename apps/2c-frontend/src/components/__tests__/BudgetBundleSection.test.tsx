import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BudgetBundleSection } from "../BudgetBundleSection";
import { createBundle } from "./fixtures";

describe("BudgetBundleSection", () => {
  afterEach(() => {
    cleanup();
  });

  it("renders budget tiers and calls onAddBundle", async () => {
    const user = userEvent.setup();
    const starterBundle = createBundle();
    const onAddBundle = vi.fn();

    render(<BudgetBundleSection bundles={[starterBundle]} onAddBundle={onAddBundle} />);

    expect(screen.getByText("Starter")).toBeInTheDocument();
    expect(screen.getByText("Balanced")).toBeInTheDocument();
    expect(screen.getByText("Pro")).toBeInTheDocument();
    expect(screen.getByText("small room, quiet typing")).toBeInTheDocument();
    expect(screen.getByText("1. Compact Mechanical Keyboard")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Add Programmer Starter" }));

    expect(onAddBundle).toHaveBeenCalledWith(starterBundle);
  });
});
