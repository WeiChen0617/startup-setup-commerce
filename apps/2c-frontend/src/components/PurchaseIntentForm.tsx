"use client";

import { useState } from "react";
import type { PublicProductDto } from "@startup-setup-commerce/sandbox-contract";
import { submitPurchaseIntent } from "@/lib/api";

export interface PurchaseIntentItem {
  product: PublicProductDto;
  quantity: number;
}

interface PurchaseIntentFormProps {
  items: PurchaseIntentItem[];
  onSubmitted: (orderNumber: string) => void;
}

export function PurchaseIntentForm({ items, onSubmitted }: PurchaseIntentFormProps) {
  const [contactEmail, setContactEmail] = useState("");
  const [userNote, setUserNote] = useState("");
  const [budgetRange, setBudgetRange] = useState("");
  const [useCase, setUseCase] = useState("");
  const [preferenceTags, setPreferenceTags] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const hasItems = items.length > 0;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!hasItems || submitting) {
      return;
    }

    setError(null);
    setSubmitting(true);

    try {
      const trimmedEmail = contactEmail.trim();
      const trimmedNote = userNote.trim();
      const order = await submitPurchaseIntent({
        ...(trimmedEmail ? { contactEmail: trimmedEmail } : {}),
        ...(trimmedNote ? { userNote: trimmedNote } : {}),
        ...(budgetRange ? { budgetRange } : {}),
        ...(useCase ? { useCase } : {}),
        ...(preferenceTags.length > 0 ? { preferenceTags } : {}),
        items: items.map((item) => ({
          productId: item.product.id,
          quantity: item.quantity,
        })),
      });

      onSubmitted(order.orderNumber);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Unable to submit intent.");
    } finally {
      setSubmitting(false);
    }
  }

  function togglePreferenceTag(tag: string) {
    setPreferenceTags((currentTags) =>
      currentTags.includes(tag)
        ? currentTags.filter((currentTag) => currentTag !== tag)
        : [...currentTags, tag],
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="budget-range">Budget range</label>
      <select
        id="budget-range"
        name="budgetRange"
        onChange={(event) => setBudgetRange(event.target.value)}
        value={budgetRange}
      >
        <option value="">Not sure yet</option>
        <option value="under-100">under-100</option>
        <option value="100-200">100-200</option>
        <option value="200-plus">200-plus</option>
      </select>

      <label htmlFor="use-case">Use case</label>
      <select
        id="use-case"
        name="useCase"
        onChange={(event) => setUseCase(event.target.value)}
        value={useCase}
      >
        <option value="">Not sure yet</option>
        <option value="remote work">remote work</option>
        <option value="study">study</option>
        <option value="gaming">gaming</option>
        <option value="content creation">content creation</option>
      </select>

      <fieldset>
        <legend>Preferences</legend>
        {PREFERENCE_TAGS.map((tag) => (
          <label key={tag} style={{ display: "block" }}>
            <input
              checked={preferenceTags.includes(tag)}
              onChange={() => togglePreferenceTag(tag)}
              type="checkbox"
            />{" "}
            {tag}
          </label>
        ))}
      </fieldset>

      <label htmlFor="contact-email">Contact email</label>
      <input
        id="contact-email"
        name="contactEmail"
        onChange={(event) => setContactEmail(event.target.value)}
        placeholder="you@example.com"
        type="email"
        value={contactEmail}
      />

      <label htmlFor="user-note">Note for the sourcing team</label>
      <textarea
        id="user-note"
        name="userNote"
        onChange={(event) => setUserNote(event.target.value)}
        placeholder="Tell us anything about your desk, budget, or constraints."
        value={userNote}
      />

      {error ? <p role="alert">{error}</p> : null}

      <button disabled={!hasItems || submitting} type="submit">
        {submitting ? "Submitting..." : "Submit purchase intent"}
      </button>
    </form>
  );
}

const PREFERENCE_TAGS = [
  "small room",
  "quiet typing",
  "minimalist",
  "RGB-free",
  "video-call ready",
  "low budget",
];
