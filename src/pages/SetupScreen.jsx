import { useState } from "react";
import Brand from "../components/Brand";

export default function SetupScreen({ onComplete }) {
  const [pin, setPin] = useState("");
  const [name, setName] = useState("");
  const [ageGroup, setAgeGroup] = useState("5-7");
  const [minutes, setMinutes] = useState(15);

  function startKidTube() {
    if (pin.length !== 4) {
      alert("Please create a 4-digit parent PIN.");
      return;
    }

    if (!name.trim()) {
      alert("Please enter the child's name.");
      return;
    }

    const profile = {
      id: crypto.randomUUID?.() || String(Date.now()),
      name: name.trim(),
      ageGroup,
    };

    localStorage.setItem("kidtube_pin", JSON.stringify(pin));
    localStorage.setItem("kidtube_profiles", JSON.stringify([profile]));
    localStorage.setItem("kidtube_timer_minutes", JSON.stringify(minutes));
    localStorage.setItem("kidtube_history", JSON.stringify([]));

    onComplete(profile, minutes);
  }

  return (
    <main className="setup-page">
      <section className="setup-card">
        <Brand />

        <div className="setup-icon">🦉</div>
        <h1>Welcome to KidTube</h1>
        <p className="muted">
          A parent sets a safe time limit before watching begins.
        </p>

        <label>
          Create Parent PIN
          <input
            type="password"
            inputMode="numeric"
            maxLength="4"
            placeholder="4 digits"
            value={pin}
            onChange={(event) => setPin(event.target.value.replace(/\D/g, ""))}
          />
        </label>

        <label>
          Kid's Name
          <input
            placeholder="For example: Mia"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </label>

        <label>
          Age Group
          <select
            value={ageGroup}
            onChange={(event) => setAgeGroup(event.target.value)}
          >
            <option value="3-4">3–4 years</option>
            <option value="5-7">5–7 years</option>
            <option value="8-10">8–10 years</option>
            <option value="11-12">11–12 years</option>
          </select>
        </label>

        <p className="input-label">Required Session Time</p>

        <div className="time-options">
          {[15, 30, 45, 60].map((time) => (
            <button
              className={`time-option ${minutes === time ? "selected" : ""}`}
              key={time}
              onClick={() => setMinutes(time)}
            >
              {time} min
            </button>
          ))}
        </div>

        <button className="button primary-button full-button" onClick={startKidTube}>
          Start KidTube
        </button>
      </section>
    </main>
  );
}
