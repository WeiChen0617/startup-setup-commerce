import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ProductAlternativeEditor } from "../ProductAlternativeEditor";
import { createAdminProduct, createProductAlternative } from "./fixtures";

describe("ProductAlternativeEditor", () => {
  afterEach(() => {
    cleanup();
  });

  it("shows existing alternatives and creation controls", () => {
    const currentProduct = createAdminProduct();
    const alternativeProduct = createAdminProduct({
      id: "product-2",
      slug: "desk-mat",
      displayNameEn: "Desk Mat",
    });

    render(
      <ProductAlternativeEditor
        currentProductId={currentProduct.id}
        initialAlternatives={[createProductAlternative()]}
        productOptions={[currentProduct, alternativeProduct]}
      />,
    );

    expect(screen.getByText("Product alternatives")).toBeInTheDocument();
    expect(screen.getByText("Budget alternative")).toBeInTheDocument();
    expect(screen.getByLabelText("Alternative product")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Create alternative" })).toBeInTheDocument();
  });
});
