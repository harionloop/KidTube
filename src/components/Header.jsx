import Brand from "./Brand";

function formatTime(seconds) {
  const safe = Math.max(0, seconds);
  const minutes = Math.floor(safe / 60);
  const remaining = safe % 60;

  return `${minutes}:${String(remaining).padStart(2, "0")}`;
}

export default function Header({
  secondsLeft,
  onParent,
  onBack,
  light = false,
}) {
  return (
    <header className={`header ${light ? "header-light" : ""}`}>
      {onBack ? (
        <button className="back-button" onClick={onBack}>
          ← Back
        </button>
      ) : (
        <Brand light={light} />
      )}

      <div className="header-actions">
        <div className="timer-pill">⏳ {formatTime(secondsLeft)}</div>

        <button
          className="parent-lock"
          onClick={onParent}
          aria-label="Open parent controls"
        >
          🔒
        </button>
      </div>
    </header>
  );
}
