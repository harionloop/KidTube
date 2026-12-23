import { useEffect, useRef, useState } from "react";
import Brand from "../components/Brand";
import { getApprovedVideo } from "../data/videos";

function formatTime(seconds) {
  const safe = Math.max(0, seconds);
  const min = Math.floor(safe / 60);
  const sec = safe % 60;
  return `${min}:${String(sec).padStart(2, "0")}`;
}

export default function VideoScreen({
  category,
  subcategory,
  secondsLeft,
  onParent,
  onComplete,
}) {
  const playerRef = useRef(null);
  const furthestTimeRef = useRef(0);

  const [showBurst, setShowBurst] = useState(false);
  const [finished, setFinished] = useState(false);

  const video = getApprovedVideo(category, subcategory);

  function triggerBurst() {
    if (finished) return;

    setShowBurst(true);
    setTimeout(() => setShowBurst(false), 1400);
  }

  useEffect(() => {
    const player = playerRef.current;
    if (!player) return undefined;

    function updateProgress() {
      furthestTimeRef.current = Math.max(
        furthestTimeRef.current,
        player.currentTime
      );
    }

    function stopSkipping() {
      if (player.currentTime > furthestTimeRef.current + 0.5) {
        player.currentTime = furthestTimeRef.current;
        triggerBurst();
      }
    }

    function videoEnded() {
      setFinished(true);
      setTimeout(onComplete, 1600);
    }

    player.addEventListener("timeupdate", updateProgress);
    player.addEventListener("seeking", stopSkipping);
    player.addEventListener("ended", videoEnded);

    return () => {
      player.removeEventListener("timeupdate", updateProgress);
      player.removeEventListener("seeking", stopSkipping);
      player.removeEventListener("ended", videoEnded);
    };
  }, [onComplete]);

  return (
    <main
      className="video-page"
      onWheel={triggerBurst}
      onTouchMove={triggerBurst}
    >
      <video
        ref={playerRef}
        className="vertical-video"
        src={video.source}
        autoPlay
        playsInline
        controls={false}
        disablePictureInPicture
      />

      <header className="video-header">
        <Brand light />

        <div className="header-actions">
          <div className="timer-pill">⏳ {formatTime(secondsLeft)}</div>
          <button className="parent-lock" onClick={onParent}>
            🔒
          </button>
        </div>
      </header>

      <section className="video-details">
        <span className="safe-badge">✓ Parent-approved short</span>
        <h2>{video.title}</h2>
        <p>Watch until the star appears!</p>
      </section>

      {showBurst && !finished && (
        <div className="emoji-burst">
          <div>🌟 🌸 🦋 ⭐ 🌈</div>
          <p>Let's finish this video first!</p>
        </div>
      )}

      {finished && (
        <div className="reward-overlay">
          <div className="reward-star">⭐</div>
          <h1>Great watching!</h1>
          <p>You earned a star!</p>
        </div>
      )}
    </main>
  );
}
