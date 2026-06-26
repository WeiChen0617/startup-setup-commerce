"use client";

import { useState } from "react";
import type { ProductDto } from "@startup-setup-commerce/sandbox-contract";
import { submitPurchaseIntent } from "@/lib/api";

export interface PurchaseIntentItem {
  product: ProductDto;
  quantity: number;
}

interface PurchaseIntentFormProps {
  items: PurchaseIntentItem[];
  onSubmitted: (orderNumber: string) => void;
}

export function PurchaseIntentForm({ items, onSubmitted }: PurchaseIntentFormProps) {
  const [contactEmail, setContactEmail] = useState("");
  const [userNote, setUserNote] = useState("");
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

  return (
    <form onSubmit={handleSubmit}>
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
