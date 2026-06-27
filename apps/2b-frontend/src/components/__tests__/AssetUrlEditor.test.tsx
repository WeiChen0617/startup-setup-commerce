import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { AssetUrlEditor } from "../AssetUrlEditor";
import { createSandboxAsset } from "./fixtures";

describe("AssetUrlEditor", () => {
  afterEach(() => {
    cleanup();
  });

  it("shows URL asset creation and existing asset controls", () => {
    render(
      <AssetUrlEditor
        initialAssets={[createSandboxAsset()]}
        ownerId="product-1"
        ownerType="product"
      />,
    );

    expect(screen.getByText("URL assets")).toBeInTheDocument();
    expect(screen.getByLabelText("Asset URL")).toBeInTheDocument();
    expect(screen.getByDisplayValue("https://example.com/lamp.jpg")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Create asset" })).toBeInTheDocument();
  });
});
