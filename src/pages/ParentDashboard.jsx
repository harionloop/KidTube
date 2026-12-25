import { useState } from "react";
import Brand from "../components/Brand";
import { generateSuggestions } from "../utils/recommendations";
import { CATEGORIES } from "../data/categories";

export default function ParentDashboard({
  profiles,
  activeProfile,
  history,
  sessions, // From session tracking
  approvedSuggestions, // From smart suggestions
  timerMinutes,
  onClose,
  onTimerChange,
  onAddFiveMinutes,
  onChangeProfile,
  onAddProfile,
  onApproveSuggestion, // From smart suggestions
  onRemoveSuggestion, // From smart suggestions
}) {
  const [newProfileName, setNewProfileName] = useState("");
  const [newProfileAge, setNewProfileAge] = useState("5-7");

  // --- 1. Filter Data for Active Child ---
  const childHistory = history.filter(
    (entry) => entry.profileId === activeProfile.id,
  );
  const childSessions = sessions.filter(
    (s) => s.profileId === activeProfile.id,
  );
  const childApproved = approvedSuggestions[activeProfile.id] || [];

  // --- 2. Session & Time Calculations ---
  const todayStr = new Date().toLocaleDateString();
  const todaysSessions = childSessions.filter((s) => s.date === todayStr);
  const todayTotalMinutes = todaysSessions.reduce(
    (sum, s) => sum + s.durationMinutes,
    0,
  );

  // --- 3. Interest Rankings ---
  const categoryCounts = childHistory.reduce((acc, video) => {
    acc[video.categoryName] = (acc[video.categoryName] || 0) + 1;
    return acc;
  }, {});

  const sortedInterests = Object.entries(categoryCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);

  // --- 4. Smart Suggestions ---
  const rawSuggestions = generateSuggestions(childHistory);
  const pendingSuggestions = rawSuggestions.filter(
    (s) => !childApproved.find((a) => a.sub === s.sub),
  );

  function addProfile() {
    if (!newProfileName.trim()) return;
    onAddProfile({
      id: crypto.randomUUID?.() || String(Date.now()),
      name: newProfileName.trim(),
      ageGroup: newProfileAge,
    });
    setNewProfileName("");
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
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            marginBottom: "1rem",
          }}
        >
          <div>
            <p className="dashboard-label">WEEKLY REPORT</p>
            <h1>{activeProfile.name}'s Insights</h1>
          </div>

          <select
            className="profile-switcher"
            value={activeProfile.id}
            onChange={(e) =>
              onChangeProfile(profiles.find((p) => p.id === e.target.value))
            }
          >
            {profiles.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        {/* TOP LEVEL STATS */}
        <section className="stat-grid">
          <article className="stat-card highlight-card">
            <span>📱</span>
            <strong>{todayTotalMinutes} min</strong>
            <small>Screen Time Today</small>
          </article>
          <article className="stat-card">
            <span>▶️</span>
            <strong>{childHistory.length}</strong>
            <small>Total Videos Watched</small>
          </article>
          <article className="stat-card">
            <span>🗂️</span>
            <strong>{Object.keys(categoryCounts).length}</strong>
            <small>Topics Explored</small>
          </article>
        </section>

        <div className="dashboard-columns">
          {/* LEFT COL: Interests, Suggestions, Settings */}
          <div className="dashboard-col">
            <section className="dashboard-panel">
              <h2>Top Interests 🌟</h2>
              <p className="muted" style={{ fontSize: "0.9rem" }}>
                Based on completed videos.
              </p>

              {sortedInterests.length === 0 ? (
                <p className="muted">Not enough data yet. Let them play!</p>
              ) : (
                <ul className="interest-list">
                  {sortedInterests.map(([catName, count], index) => {
                    const icon =
                      childHistory.find((v) => v.categoryName === catName)
                        ?.icon || "📚";
                    const medals = ["🥇", "🥈", "🥉"];
                    return (
                      <li key={catName}>
                        <div className="interest-rank">{medals[index]}</div>
                        <div className="interest-icon">{icon}</div>
                        <div className="interest-info">
                          <strong>{catName}</strong>
                          <small>{count} videos completed</small>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            {/* SMART SUGGESTIONS PANEL */}
            <section className="dashboard-panel recommendation-panel">
              <h2>Smart Suggestions 💡</h2>
              <p className="muted" style={{ fontSize: "0.9rem" }}>
                Based on {activeProfile.name}'s interests, we recommend these
                safe topics. Approve them to pin them to their home screen.
              </p>

              {childApproved.length > 0 && (
                <div style={{ marginBottom: "1.5rem" }}>
                  <h3 style={{ fontSize: "1rem", color: "#4caf50" }}>
                    ✓ Currently on Kid's Screen
                  </h3>
                  <ul className="interest-list compact-list">
                    {childApproved.map((item) => {
                      const catInfo = CATEGORIES.find(
                        (c) => c.id === item.catId,
                      );
                      return (
                        <li key={item.sub}>
                          <div className="interest-icon small-icon">
                            {catInfo?.icon}
                          </div>
                          <div className="interest-info">
                            <strong>{item.sub}</strong>
                            <small>{catInfo?.name}</small>
                          </div>
                          <button
                            className="button secondary-button danger-text"
                            style={{
                              marginLeft: "auto",
                              minHeight: "36px",
                              padding: "0.4rem 0.8rem",
                            }}
                            onClick={() =>
                              onRemoveSuggestion(activeProfile.id, item.sub)
                            }
                          >
                            Remove
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              {pendingSuggestions.length > 0 ? (
                <div>
                  <h3 style={{ fontSize: "1rem", color: "#7168e8" }}>
                    New Ideas
                  </h3>
                  <ul className="interest-list compact-list">
                    {pendingSuggestions.map((item) => {
                      const catInfo = CATEGORIES.find(
                        (c) => c.id === item.catId,
                      );
                      return (
                        <li key={item.sub}>
                          <div className="interest-icon small-icon">
                            {catInfo?.icon}
                          </div>
                          <div className="interest-info">
                            <strong>{item.sub}</strong>
                            <small>{item.reason}</small>
                          </div>
                          <button
                            className="button primary-button"
                            style={{
                              marginLeft: "auto",
                              minHeight: "36px",
                              padding: "0.4rem 0.8rem",
                            }}
                            onClick={() =>
                              onApproveSuggestion(activeProfile.id, item)
                            }
                          >
                            + Add
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ) : (
                <p className="muted">No new suggestions at the moment.</p>
              )}
            </section>

            <section className="dashboard-panel">
              <h2>Session Timer</h2>
              <div className="time-options">
                {[15, 30, 45, 60].map((time) => (
                  <button
                    className={`time-option ${timerMinutes === time ? "selected" : ""}`}
                    key={time}
                    onClick={() => onTimerChange(time)}
                  >
                    {time} min
                  </button>
                ))}
              </div>
              <button
                className="button secondary-button"
                style={{ marginTop: "1rem", width: "100%" }}
                onClick={onAddFiveMinutes}
              >
                +5 Minutes to Current Play
              </button>
            </section>
          </div>

          {/* RIGHT COL: Sessions & History */}
          <div className="dashboard-col">
            <section className="dashboard-panel">
              <h2>Recent Sessions ⏱️</h2>
              {childSessions.length === 0 ? (
                <p className="muted">No sessions recorded yet.</p>
              ) : (
                <ul className="history-list">
                  {childSessions
                    .slice()
                    .reverse()
                    .slice(0, 5)
                    .map((session) => (
                      <li key={session.id}>
                        <span style={{ background: "#eef0ff" }}>📅</span>
                        <div>
                          <strong>{session.durationMinutes} minutes</strong>
                          <small>
                            {session.date === todayStr ? "Today" : session.date}{" "}
                            at {session.startTime}
                          </small>
                        </div>
                      </li>
                    ))}
                </ul>
              )}
            </section>

            <section className="dashboard-panel">
              <h2>Last Watched Topics</h2>
              {childHistory.length === 0 ? (
                <p className="muted">No completed videos yet.</p>
              ) : (
                <ul className="history-list">
                  {childHistory
                    .slice()
                    .reverse()
                    .slice(0, 5)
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
          </div>
        </div>
      </section>
    </main>
  );
}
