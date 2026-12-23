export default function TimeUpScreen({ onUnlock }) {
  return (
    <main className="timeup-page">
      <section className="timeup-card">
        <div className="timeup-icon">🌟</div>
        <h1>Time's up!</h1>
        <p>Let's take a break and do something fun away from the screen.</p>
        <p className="small-text">A parent can unlock KidTube if needed.</p>

        <button className="button primary-button" onClick={onUnlock}>
          Parent Unlock 🔒
        </button>
      </section>
    </main>
  );
}
