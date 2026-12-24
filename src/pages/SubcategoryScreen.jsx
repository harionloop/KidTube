import { useState } from "react";
import Header from "../components/Header";

function speak(text) {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));
}

const MAX_SELECTIONS = 3;

export default function SubcategoryScreen({
  category,
  secondsLeft,
  onParent,
  onBack,
  onSubcategorySelect, // Now passes an array
}) {
  const [selected, setSelected] = useState([]);

  function toggleSelection(sub) {
    if (selected.includes(sub)) {
      setSelected(selected.filter((item) => item !== sub));
    } else {
      if (selected.length >= MAX_SELECTIONS) {
        alert(`You can only pick up to ${MAX_SELECTIONS} topics!`);
        return;
      }
      speak(sub);
      setSelected([...selected, sub]);
    }
  }

  return (
    <main className="kid-page" style={{ paddingBottom: "100px" }}>
      <Header secondsLeft={secondsLeft} onParent={onParent} onBack={onBack} />

      <section className="subcategory-heading">
        <div className="large-category-icon" style={{ backgroundColor: category.color }}>
          {category.icon}
        </div>
        <div>
          <h1>{category.name}</h1>
          <p>Choose up to {MAX_SELECTIONS} safe topics.</p>
        </div>
      </section>

      <section className="subcategory-grid">
        {category.subs.map((sub) => {
          const isSelected = selected.includes(sub);
          return (
            <button
              key={sub}
              className="subcategory-card"
              style={{
                border: isSelected ? "4px solid #786eff" : "2px solid #e8ebf4",
                transform: isSelected ? "scale(0.98)" : "none",
              }}
              onClick={() => toggleSelection(sub)}
            >
              <span>{isSelected ? "✅" : category.icon}</span>
              <strong>{sub}</strong>
            </button>
          );
        })}
      </section>

      {/* Floating action button appears only if they selected something */}
      {selected.length > 0 && (
        <div style={{ position: "fixed", bottom: "20px", left: "0", right: "0", display: "flex", justifyContent: "center", zIndex: 10 }}>
          <button
            className="button primary-button"
            style={{ padding: "1rem 3rem", fontSize: "1.2rem", boxShadow: "0 10px 20px rgba(0,0,0,0.2)" }}
            onClick={() => onSubcategorySelect(selected)}
          >
            Watch {selected.length} Topic{selected.length > 1 ? "s" : ""} ▶
          </button>
        </div>
      )}
    </main>
  );
}
