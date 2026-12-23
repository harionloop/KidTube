import Header from "../components/Header";

function speak(text) {
  if (!window.speechSynthesis) return;

  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));
}

export default function SubcategoryScreen({
  category,
  secondsLeft,
  onParent,
  onBack,
  onSubcategorySelect,
}) {
  return (
    <main className="kid-page">
      <Header
        secondsLeft={secondsLeft}
        onParent={onParent}
        onBack={onBack}
      />

      <section className="subcategory-heading">
        <div
          className="large-category-icon"
          style={{ backgroundColor: category.color }}
        >
          {category.icon}
        </div>

        <div>
          <h1>{category.name}</h1>
          <p>Choose one safe topic.</p>
        </div>
      </section>

      <section className="subcategory-grid">
        {category.subs.map((subcategory) => (
          <button
            key={subcategory}
            className="subcategory-card"
            onClick={() => {
              speak(subcategory);
              onSubcategorySelect(subcategory);
            }}
          >
            <span>{category.icon}</span>
            <strong>{subcategory}</strong>
            <small>Watch one short video</small>
          </button>
        ))}
      </section>
    </main>
  );
}
