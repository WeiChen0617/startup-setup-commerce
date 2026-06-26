"use client";

import { useState } from "react";
import {
  ORDER_STATUSES,
  type OrderStatus,
  type UpdateMockOrderStatusInput,
} from "@startup-setup-commerce/sandbox-contract";

interface OrderStatusFormProps {
  initialStatus: OrderStatus;
  onSubmit: (input: UpdateMockOrderStatusInput) => void | Promise<void>;
}

export function OrderStatusForm({ initialStatus, onSubmit }: OrderStatusFormProps) {
  const [status, setStatus] = useState<OrderStatus>(initialStatus);
  const [internalNote, setInternalNote] = useState("");

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void onSubmit({
          status,
          internalNote: internalNote || undefined,
        });
      }}
      style={{ display: "grid", gap: "12px" }}
    >
      <label style={{ display: "grid", gap: "6px" }}>
        Status
        <select
          onChange={(event) => setStatus(event.target.value as OrderStatus)}
          value={status}
        >
          {ORDER_STATUSES.map((orderStatus) => (
            <option key={orderStatus} value={orderStatus}>
              {orderStatus}
            </option>
          ))}
        </select>
      </label>

      <label style={{ display: "grid", gap: "6px" }}>
        Internal note
        <textarea
          onChange={(event) => setInternalNote(event.target.value)}
          rows={3}
          value={internalNote}
        />
      </label>

      <button type="submit">Update status</button>
    </form>
  );
}
