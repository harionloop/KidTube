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

export default function KidHome({ profile, secondsLeft, onParent, onCategorySelect }) {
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
