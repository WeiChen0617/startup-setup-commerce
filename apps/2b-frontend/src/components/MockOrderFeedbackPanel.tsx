"use client";

import { useState, type CSSProperties, type FormEvent } from "react";
import type {
  MockOrderDto,
  UpdateMockOrderFeedbackInput,
  UpdateMockOrderStatusInput,
} from "@startup-setup-commerce/sandbox-contract";
import {
  updateMockOrderFeedback,
  updateMockOrderStatus,
} from "@/lib/api";
import { formatGbp } from "@/lib/money";
import { OrderStatusForm } from "./OrderStatusForm";

interface MockOrderFeedbackPanelProps {
  initialOrders: MockOrderDto[];
}

interface FeedbackFormState {
  operatorNote: string;
  operatorConclusion: string;
}

export function MockOrderFeedbackPanel({ initialOrders }: MockOrderFeedbackPanelProps) {
  const [orders, setOrders] = useState(initialOrders);
  const [feedbackForms, setFeedbackForms] = useState(() =>
    Object.fromEntries(initialOrders.map((order) => [order.id, orderToFeedbackForm(order)])),
  );
  const [savingOrderId, setSavingOrderId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  function setFeedbackField(
    orderId: string,
    field: keyof FeedbackFormState,
    value: string,
  ) {
    setFeedbackForms((currentForms) => ({
      ...currentForms,
      [orderId]: {
        ...currentForms[orderId],
        [field]: value,
      },
    }));
  }

  async function handleStatusSubmit(orderId: string, input: UpdateMockOrderStatusInput) {
    await runOrderMutation("Order status saved.", orderId, () =>
      updateMockOrderStatus(orderId, input),
    );
  }

  async function handleFeedbackSubmit(
    orderId: string,
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    const form = feedbackForms[orderId];
    const input: UpdateMockOrderFeedbackInput = {
      operatorNote: form.operatorNote,
      operatorConclusion: form.operatorConclusion,
    };

    await runOrderMutation("Operator feedback saved.", orderId, () =>
      updateMockOrderFeedback(orderId, input),
    );
  }

  async function runOrderMutation(
    successMessage: string,
    orderId: string,
    mutation: () => Promise<MockOrderDto>,
  ) {
    setSavingOrderId(orderId);
    setMessage(null);
    setErrorMessage(null);

    try {
      const updatedOrder = await mutation();

      setOrders((currentOrders) =>
        currentOrders.map((order) => (order.id === orderId ? updatedOrder : order)),
      );
      setFeedbackForms((currentForms) => ({
        ...currentForms,
        [updatedOrder.id]: orderToFeedbackForm(updatedOrder),
      }));
      setMessage(successMessage);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Order could not be saved.");
    } finally {
      setSavingOrderId(null);
    }
  }

  if (orders.length === 0) {
    return <p>No mock orders have been submitted yet.</p>;
  }

  return (
    <div style={{ display: "grid", gap: "16px" }}>
      {message ? <p role="status">{message}</p> : null}
      {errorMessage ? <p role="alert">{errorMessage}</p> : null}

      {orders.map((order) => {
        const feedbackForm = feedbackForms[order.id] ?? orderToFeedbackForm(order);

        return (
          <article key={order.id} style={cardStyle}>
            <header>
              <p>Mock order</p>
              <h2>{order.orderNumber}</h2>
              <p>
                Status: <strong>{order.status}</strong>
              </p>
              <p>Total: {formatGbp(order.totalPricePence)}</p>
              <p>
                Contact: {order.contactName ?? "No name"}{" "}
                {order.contactEmail ? `(${order.contactEmail})` : ""}
              </p>
            </header>

            <section aria-label={`Buyer context for ${order.orderNumber}`} style={sectionStyle}>
              <h3>Buyer context</h3>
              <p>Budget: {order.budgetRange ?? "No budget range"}</p>
              <p>Use case: {order.useCase ?? "No use case"}</p>
              <p>
                Tags:{" "}
                {order.preferenceTags.length > 0
                  ? order.preferenceTags.join(", ")
                  : "No preference tags"}
              </p>
              {order.userNote ? <p>User note: {order.userNote}</p> : null}
            </section>

            <section aria-label={`Items for ${order.orderNumber}`} style={sectionStyle}>
              <h3>Items</h3>
              <ul>
                {order.items.map((item) => (
                  <li key={`${order.id}-${item.productId}`}>
                    {item.quantity} × {item.displayNameEn} —{" "}
                    {formatGbp(item.displayPricePence * item.quantity)}
                  </li>
                ))}
              </ul>
            </section>

            <section aria-label={`Update status for ${order.orderNumber}`} style={sectionStyle}>
              <h3>Update status</h3>
              <OrderStatusForm
                initialStatus={order.status}
                onSubmit={(input) => handleStatusSubmit(order.id, input)}
              />
            </section>

            <form
              aria-label={`Operator feedback for ${order.orderNumber}`}
              onSubmit={(event) => void handleFeedbackSubmit(order.id, event)}
              style={sectionStyle}
            >
              <h3>Operator feedback</h3>
              <label style={labelStyle}>
                Operator note
                <textarea
                  onChange={(event) =>
                    setFeedbackField(order.id, "operatorNote", event.target.value)
                  }
                  rows={4}
                  value={feedbackForm.operatorNote}
                />
              </label>
              <label style={labelStyle}>
                Operator conclusion
                <textarea
                  onChange={(event) =>
                    setFeedbackField(order.id, "operatorConclusion", event.target.value)
                  }
                  rows={4}
                  value={feedbackForm.operatorConclusion}
                />
              </label>
              <button disabled={savingOrderId === order.id} type="submit">
                Save feedback
              </button>
            </form>

            {savingOrderId === order.id ? <p role="status">Saving order…</p> : null}
          </article>
        );
      })}
    </div>
  );
}

function orderToFeedbackForm(order: MockOrderDto): FeedbackFormState {
  return {
    operatorNote: order.operatorNote ?? "",
    operatorConclusion: order.operatorConclusion ?? "",
  };
}

const cardStyle = {
  border: "1px solid #d4d4d8",
  borderRadius: "14px",
  display: "grid",
  gap: "16px",
  padding: "18px",
} satisfies CSSProperties;

const sectionStyle = {
  border: "1px solid #e4e4e7",
  borderRadius: "12px",
  display: "grid",
  gap: "12px",
  padding: "14px",
} satisfies CSSProperties;

const labelStyle = {
  display: "grid",
  gap: "6px",
} satisfies CSSProperties;
