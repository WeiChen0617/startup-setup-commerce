import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { PromptTemplatePanel } from "../PromptTemplatePanel";
import { createPromptTemplate } from "./fixtures";

describe("PromptTemplatePanel", () => {
  afterEach(() => {
    cleanup();
  });

  it("shows prompt rendering and AI output controls", () => {
    render(
      <PromptTemplatePanel
        initialTemplates={[createPromptTemplate()]}
        productId="product-1"
      />,
    );

    expect(screen.getByText("Prompt templates")).toBeInTheDocument();
    expect(screen.getByLabelText("Template")).toBeInTheDocument();
    expect(screen.getByLabelText("AI output")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Render prompt" })).toBeInTheDocument();
  });
});
