import Header from "../components/Header";
import { CATEGORIES } from "../data/categories";

function speak(text) {
  if (!window.speechSynthesis) return;

  window.speechSynthesis.cancel();
  const message = new SpeechSynthesisUtterance(text);
  message.rate = 0.85;
  window.speechSynthesis.speak(message);
}

export default function KidHome({
  profile,
  secondsLeft,
  onParent,
  onCategorySelect,
}) {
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
        {CATEGORIES.map((category) => (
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
