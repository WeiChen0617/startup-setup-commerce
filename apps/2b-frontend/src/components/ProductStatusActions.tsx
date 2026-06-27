"use client";

import { useState } from "react";

interface ProductStatusActionsProps {
  disabled: boolean;
  onApprove: () => void | Promise<void>;
  onReject: (reason: string) => void | Promise<void>;
  onPublish: () => void | Promise<void>;
  onSetMissingPrice: () => void | Promise<void>;
  onSetUnavailable: () => void | Promise<void>;
}

export function ProductStatusActions({
  disabled,
  onApprove,
  onReject,
  onPublish,
  onSetMissingPrice,
  onSetUnavailable,
}: ProductStatusActionsProps) {
  const [rejectionReason, setRejectionReason] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  function handleReject() {
    const trimmedReason = rejectionReason.trim();

    if (!trimmedReason) {
      setErrorMessage("Enter a rejection reason.");
      return;
    }

    setErrorMessage(null);
    void onReject(trimmedReason);
  }

  return (
    <section
      style={{
        border: "1px solid #d4d4d8",
        borderRadius: "14px",
        display: "grid",
        gap: "12px",
        padding: "18px",
      }}
    >
      <h2>Status actions</h2>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
        <button disabled={disabled} onClick={() => void onApprove()} type="button">
          Approve
        </button>
        <button disabled={disabled} onClick={() => void onPublish()} type="button">
          Publish to 2C
        </button>
        <button disabled={disabled} onClick={() => void onSetMissingPrice()} type="button">
          Mark missing price
        </button>
        <button disabled={disabled} onClick={() => void onSetUnavailable()} type="button">
          Mark unavailable
        </button>
      </div>

      <label style={{ display: "grid", gap: "6px" }}>
        Rejection reason
        <textarea
          disabled={disabled}
          onChange={(event) => setRejectionReason(event.target.value)}
          rows={3}
          value={rejectionReason}
        />
      </label>
      <button disabled={disabled} onClick={handleReject} type="button">
        Reject
      </button>
      {errorMessage ? <p role="alert">{errorMessage}</p> : null}
    </section>
  );
}
