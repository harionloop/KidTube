export default function Brand({ light = false }) {
  return (
    <div className={`brand ${light ? "brand-light" : ""}`}>
      <span className="brand-play">▶</span>
      <span>KidTube</span>
    </div>
  );
}
