"use client";

import {
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
} from "react";
import type {
  PromptTemplateDto,
  PromptTemplateType,
} from "@startup-setup-commerce/sandbox-contract";
import {
  listPromptTemplates,
  renderPrompt,
  updateBundle,
  updateProduct,
} from "@/lib/api";

interface BundlePromptOption {
  id: string;
  title: string;
}

interface PromptTemplatePanelProps {
  initialTemplates?: PromptTemplateDto[];
  productId?: string;
  bundleId?: string;
  bundleOptions?: BundlePromptOption[];
}

export function PromptTemplatePanel({
  initialTemplates,
  productId,
  bundleId,
  bundleOptions = [],
}: PromptTemplatePanelProps) {
  const [templates, setTemplates] = useState(initialTemplates ?? []);
  const [selectedTemplateId, setSelectedTemplateId] = useState(initialTemplates?.[0]?.id ?? "");
  const [targetBundleId, setTargetBundleId] = useState(bundleId ?? bundleOptions[0]?.id ?? "");
  const [renderedPrompt, setRenderedPrompt] = useState("");
  const [aiOutput, setAiOutput] = useState("");
  const [loadingTemplates, setLoadingTemplates] = useState(!initialTemplates);
  const [working, setWorking] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (initialTemplates) {
      return;
    }

    let isMounted = true;

    async function loadTemplates() {
      setLoadingTemplates(true);
      setErrorMessage(null);

      try {
        const loadedTemplates = await listPromptTemplates();

        if (isMounted) {
          setTemplates(loadedTemplates);
          setSelectedTemplateId(loadedTemplates[0]?.id ?? "");
        }
      } catch (error) {
        if (isMounted) {
          setErrorMessage(
            error instanceof Error ? error.message : "Prompt templates could not be loaded.",
          );
        }
      } finally {
        if (isMounted) {
          setLoadingTemplates(false);
        }
      }
    }

    void loadTemplates();

    return () => {
      isMounted = false;
    };
  }, [initialTemplates]);

  const usableTemplates = useMemo(
    () =>
      templates.filter((template) => {
        if (!template.enabled) {
          return false;
        }

        if (template.templateType === "bundle_copy") {
          return Boolean(targetBundleId);
        }

        return Boolean(productId);
      }),
    [productId, targetBundleId, templates],
  );

  useEffect(() => {
    if (
      usableTemplates.length > 0 &&
      !usableTemplates.some((template) => template.id === selectedTemplateId)
    ) {
      setSelectedTemplateId(usableTemplates[0].id);
    }
  }, [selectedTemplateId, usableTemplates]);

  const selectedTemplate = usableTemplates.find(
    (template) => template.id === selectedTemplateId,
  );

  async function handleRenderPrompt() {
    if (!selectedTemplate) {
      return;
    }

    setWorking(true);
    setMessage(null);
    setErrorMessage(null);

    try {
      const rendered = await renderPrompt(selectedTemplate.id, promptInput(selectedTemplate));

      setRenderedPrompt(rendered.prompt);
      setMessage("Prompt rendered.");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Prompt could not be rendered.");
    } finally {
      setWorking(false);
    }
  }

  async function handleCopyPrompt() {
    setMessage(null);
    setErrorMessage(null);

    try {
      await navigator.clipboard?.writeText(renderedPrompt);
      setMessage("Prompt copied.");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Prompt could not be copied.");
    }
  }

  async function handleSaveDraft() {
    if (!selectedTemplate) {
      return;
    }

    const trimmedOutput = aiOutput.trim();

    if (!trimmedOutput) {
      setErrorMessage("Paste AI output before saving.");
      return;
    }

    setWorking(true);
    setMessage(null);
    setErrorMessage(null);

    try {
      if (selectedTemplate.templateType === "bundle_copy") {
        if (!targetBundleId) {
          throw new Error("Choose a bundle before saving bundle copy.");
        }

        await updateBundle(targetBundleId, { aiCopyDraft: trimmedOutput });
      } else {
        if (!productId) {
          throw new Error("A product is required before saving product prompt output.");
        }

        await updateProduct(productId, productDraftInput(selectedTemplate.templateType, trimmedOutput));
      }

      setMessage("AI draft saved.");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "AI draft could not be saved.");
    } finally {
      setWorking(false);
    }
  }

  function promptInput(template: PromptTemplateDto) {
    if (template.templateType === "bundle_copy") {
      if (!targetBundleId) {
        throw new Error("Choose a bundle before rendering bundle copy.");
      }

      return { bundleId: targetBundleId };
    }

    if (!productId) {
      throw new Error("A product is required before rendering this prompt.");
    }

    return { productId };
  }

  return (
    <section style={sectionStyle}>
      <header>
        <h2>Prompt templates</h2>
        <p>Render an operator prompt, copy it to an AI tool, then paste the output back into the matching draft field.</p>
      </header>

      {message ? <p role="status">{message}</p> : null}
      {errorMessage ? <p role="alert">{errorMessage}</p> : null}

      {bundleOptions.length > 0 ? (
        <label style={labelStyle}>
          Bundle
          <select
            onChange={(event) => setTargetBundleId(event.target.value)}
            value={targetBundleId}
          >
            {bundleOptions.map((bundle) => (
              <option key={bundle.id} value={bundle.id}>
                {bundle.title}
              </option>
            ))}
          </select>
        </label>
      ) : null}

      <label style={labelStyle}>
        Template
        <select
          disabled={loadingTemplates || usableTemplates.length === 0}
          onChange={(event) => setSelectedTemplateId(event.target.value)}
          value={selectedTemplateId}
        >
          {usableTemplates.map((template) => (
            <option key={template.id} value={template.id}>
              {template.title} ({template.templateType})
            </option>
          ))}
        </select>
      </label>

      {selectedTemplate ? (
        <details>
          <summary>Template body</summary>
          <pre style={preStyle}>{selectedTemplate.body}</pre>
        </details>
      ) : (
        <p>No enabled prompt templates are available for this target.</p>
      )}

      <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
        <button disabled={!selectedTemplate || working} onClick={() => void handleRenderPrompt()} type="button">
          Render prompt
        </button>
        <button disabled={!renderedPrompt} onClick={() => void handleCopyPrompt()} type="button">
          Copy rendered prompt
        </button>
      </div>

      <label style={labelStyle}>
        Rendered prompt
        <textarea
          onChange={(event) => setRenderedPrompt(event.target.value)}
          rows={8}
          value={renderedPrompt}
        />
      </label>

      <label style={labelStyle}>
        AI output
        <textarea
          onChange={(event) => setAiOutput(event.target.value)}
          rows={10}
          value={aiOutput}
        />
      </label>

      <button disabled={!selectedTemplate || working} onClick={() => void handleSaveDraft()} type="button">
        Save AI draft
      </button>
    </section>
  );
}

function productDraftInput(templateType: PromptTemplateType, output: string) {
  if (templateType === "curation_judgment") {
    return { aiCurationDraft: output };
  }

  return { aiProductCopyDraft: output };
}

const sectionStyle = {
  border: "1px solid #d4d4d8",
  borderRadius: "14px",
  display: "grid",
  gap: "14px",
  padding: "18px",
} satisfies CSSProperties;

const labelStyle = {
  display: "grid",
  gap: "6px",
} satisfies CSSProperties;

const preStyle = {
  background: "#f4f4f5",
  borderRadius: "10px",
  overflow: "auto",
  padding: "12px",
  whiteSpace: "pre-wrap",
} satisfies CSSProperties;
