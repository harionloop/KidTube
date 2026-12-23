import { useState } from "react";

export default function PinModal({ title = "Parent Check", onCancel, onSuccess }) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");

  function unlock() {
    const savedPin = JSON.parse(localStorage.getItem("kidtube_pin") || '""');

    if (pin === savedPin) {
      onSuccess();
      return;
    }

    setPin("");
    setError("Incorrect PIN. Please try again.");
  }

  return (
    <div className="modal-overlay">
      <section className="modal-card">
        <div className="modal-icon">🦉</div>
        <h2>{title}</h2>
        <p>Ask a parent to enter the 4-digit PIN.</p>

        <input
          className="pin-input"
          autoFocus
          type="password"
          inputMode="numeric"
          maxLength="4"
          placeholder="••••"
          value={pin}
          onChange={(event) => {
            setError("");
            setPin(event.target.value.replace(/\D/g, ""));
          }}
          onKeyDown={(event) => event.key === "Enter" && unlock()}
        />

        {error && <p className="error-message">{error}</p>}

        <div className="button-row">
          {onCancel && (
            <button className="button secondary-button" onClick={onCancel}>
              Cancel
            </button>
          )}

          <button className="button primary-button" onClick={unlock}>
            Unlock
          </button>
        </div>
      </section>
    </div>
  );
}
