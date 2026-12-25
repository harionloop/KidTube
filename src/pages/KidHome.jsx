import { useMemo } from "react";
import Header from "../components/Header";
import { CATEGORIES } from "../data/categories";

function speak(text) {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));
}

// Fisher-Yates shuffle algorithm
function shuffleArray(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export default function KidHome({
  profile,
  secondsLeft,
  onParent,
  onCategorySelect,
  approvedSuggestions,
  onDirectSubcategorySelect,
}) {
  // Shuffle categories only when the component mounts
  const shuffledCategories = useMemo(() => shuffleArray(CATEGORIES), []);

  return (
    <main className="kid-page">
      <Header secondsLeft={secondsLeft} onParent={onParent} />
      <section className="kid-intro">
        <div className="kid-intro-icon">🦉</div>
        <div>
          <h1>Hello, {profile.name}!</h1>
          <p>What would you like to explore?</p>
        </div>
      </section>

      {/* PARENT APPROVED SUGGESTIONS SECTION */}
      {approvedSuggestions && approvedSuggestions.length > 0 && (
        <section
          style={{
            maxWidth: "1350px",
            margin: "0 auto 2rem",
            padding: "0 1.5rem",
          }}
        >
          <h2
            style={{
              color: "#786eff",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
            }}
          >
            ⭐ Picked For You
          </h2>
          <div
            className="subcategory-grid"
            style={{
              padding: "0",
              maxWidth: "100%",
              gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
            }}
          >
            {approvedSuggestions.map((item) => {
              const catInfo = CATEGORIES.find((c) => c.id === item.catId);
              if (!catInfo) return null;

              return (
                <button
                  key={item.sub}
                  className="subcategory-card highlight-card"
                  style={{ background: catInfo.color }}
                  onClick={() => {
                    speak(item.sub);
                    onDirectSubcategorySelect(item.catId, item.sub);
                  }}
                >
                  <span style={{ fontSize: "2.5rem" }}>{catInfo.icon}</span>
                  <strong style={{ color: "#25304a", fontSize: "1.2rem" }}>
                    {item.sub}
                  </strong>
                  <small style={{ color: "#4a5570" }}>
                    Tap to watch this topic!
                  </small>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* REGULAR CATEGORY GRID */}
      <h2
        style={{
          maxWidth: "1350px",
          margin: "0 auto 1rem",
          padding: "0 1.5rem",
          color: "#3d4864",
        }}
      >
        Explore More Categories
      </h2>

      <section className="category-grid">
        {shuffledCategories.map((category) => (
          <button
            className="category-card"
            key={category.id}
            style={{ backgroundColor: category.color }}
            onClick={() => {
              speak(category.name);
              onCategorySelect(category);
            }}
          >
            <span className="category-icon">{category.icon}</span>
            <strong>{category.name}</strong>
            <small>🔊</small>
          </button>
        ))}
      </section>
    </main>
  );
}
