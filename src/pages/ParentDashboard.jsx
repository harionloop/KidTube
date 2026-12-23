import { useState } from "react";
import Brand from "../components/Brand";

export default function ParentDashboard({
  profiles,
  activeProfile,
  history,
  timerMinutes,
  onClose,
  onTimerChange,
  onAddFiveMinutes,
  onChangeProfile,
  onAddProfile,
}) {
  const [name, setName] = useState("");
  const [ageGroup, setAgeGroup] = useState("5-7");

  const watchedVideos = history.filter(
    (entry) => entry.profileId === activeProfile.id
  );

  const uniqueCategories = new Set(
    watchedVideos.map((entry) => entry.categoryName)
  ).size;

  function addProfile() {
    if (!name.trim()) return;

    onAddProfile({
      id: crypto.randomUUID?.() || String(Date.now()),
      name: name.trim(),
      ageGroup,
    });

    setName("");
  }

  return (
    <main className="dashboard-page">
      <header className="dashboard-header">
        <Brand />
        <button className="button primary-button" onClick={onClose}>
          Back to Kid Mode
        </button>
      </header>

      <section className="dashboard-content">
        <p className="dashboard-label">PARENT DASHBOARD</p>
        <h1>KidTube Controls</h1>
        <p className="muted">
          Review viewing activity and change session settings.
        </p>

        <section className="stat-grid">
          <article className="stat-card">
            <span>⏱️</span>
            <strong>{timerMinutes} min</strong>
            <small>Session Setting</small>
          </article>

          <article className="stat-card">
            <span>▶️</span>
            <strong>{watchedVideos.length}</strong>
            <small>Videos Completed</small>
          </article>

          <article className="stat-card">
            <span>🗂️</span>
            <strong>{uniqueCategories}</strong>
            <small>Topics Explored</small>
          </article>
        </section>

        <section className="dashboard-panel">
          <h2>Session Time</h2>

          <div className="time-options">
            {[15, 30, 45, 60].map((time) => (
              <button
                className={`time-option ${
                  timerMinutes === time ? "selected" : ""
                }`}
                key={time}
                onClick={() => onTimerChange(time)}
              >
                {time} min
              </button>
            ))}
          </div>

          <button className="button secondary-button" onClick={onAddFiveMinutes}>
            +5 Minutes for Current Session
          </button>
        </section>

        <section className="dashboard-panel">
          <h2>Kid Profiles</h2>

          <div className="profile-list">
            {profiles.map((profile) => (
              <button
                className={`profile-button ${
                  profile.id === activeProfile.id ? "active-profile" : ""
                }`}
                key={profile.id}
                onClick={() => onChangeProfile(profile)}
              >
                👧 {profile.name} ({profile.ageGroup})
              </button>
            ))}
          </div>

          <div className="add-profile-row">
            <input
              value={name}
              placeholder="New profile name"
              onChange={(event) => setName(event.target.value)}
            />

            <select
              value={ageGroup}
              onChange={(event) => setAgeGroup(event.target.value)}
            >
              <option value="3-4">3–4</option>
              <option value="5-7">5–7</option>
              <option value="8-10">8–10</option>
              <option value="11-12">11–12</option>
            </select>

            <button className="button primary-button" onClick={addProfile}>
              Add Profile
            </button>
          </div>
        </section>

        <section className="dashboard-panel">
          <h2>Recent Watch History</h2>

          {watchedVideos.length === 0 ? (
            <p className="muted">No completed videos yet.</p>
          ) : (
            <ul className="history-list">
              {watchedVideos
                .slice()
                .reverse()
                .slice(0, 10)
                .map((item) => (
                  <li key={item.id}>
                    <span>{item.icon}</span>
                    <div>
                      <strong>{item.subcategory}</strong>
                      <small>
                        {item.categoryName} ·{" "}
                        {new Date(item.completedAt).toLocaleDateString()}
                      </small>
                    </div>
                  </li>
                ))}
            </ul>
          )}
        </section>
      </section>
    </main>
  );
}
