"use client";

import { useState } from "react";
import type { MockOrderDto, UpdateMockOrderStatusInput } from "@startup-setup-commerce/sandbox-contract";
import { updateMockOrderStatus } from "@/lib/api";
import { formatGbp } from "@/lib/money";
import { OrderStatusForm } from "./OrderStatusForm";

interface MockOrderListProps {
  initialOrders: MockOrderDto[];
}

export function MockOrderList({ initialOrders }: MockOrderListProps) {
  const [orders, setOrders] = useState(initialOrders);
  const [savingOrderId, setSavingOrderId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleStatusSubmit(orderId: string, input: UpdateMockOrderStatusInput) {
    setSavingOrderId(orderId);
    setErrorMessage(null);

    try {
      const updatedOrder = await updateMockOrderStatus(orderId, input);

      setOrders((currentOrders) =>
        currentOrders.map((order) => (order.id === orderId ? updatedOrder : order)),
      );
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Failed to update order status.");
    } finally {
      setSavingOrderId(null);
    }
  }

  if (orders.length === 0) {
    return <p>No mock orders have been submitted yet.</p>;
  }

  return (
    <div style={{ display: "grid", gap: "16px" }}>
      {errorMessage ? <p role="alert">{errorMessage}</p> : null}

      {orders.map((order) => (
        <article
          key={order.id}
          style={{
            border: "1px solid #d4d4d8",
            borderRadius: "14px",
            display: "grid",
            gap: "16px",
            padding: "18px",
          }}
        >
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

          <section aria-label={`Items for ${order.orderNumber}`}>
            <h3>Items</h3>
            <ul>
              {order.items.map((item) => (
                <li key={`${order.id}-${item.productId}`}>
                  {item.quantity} × {item.displayNameEn} —{" "}
                  {formatGbp(item.displayPricePence * item.quantity)}
                  {item.procurementSourceName ? ` from ${item.procurementSourceName}` : ""}
                </li>
              ))}
            </ul>
          </section>

          {order.userNote ? (
            <section>
              <h3>User note</h3>
              <p>{order.userNote}</p>
            </section>
          ) : null}

          <section>
            <h3>Internal note</h3>
            <p>{order.internalNote ?? "No internal note yet."}</p>
          </section>

          <section aria-label={`Update status for ${order.orderNumber}`}>
            <h3>Update status</h3>
            <OrderStatusForm
              initialStatus={order.status}
              onSubmit={(input) => handleStatusSubmit(order.id, input)}
            />
            {savingOrderId === order.id ? <p role="status">Saving status…</p> : null}
          </section>
        </article>
      ))}
    </div>
  );
}
