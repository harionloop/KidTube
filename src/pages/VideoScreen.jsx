
import { useEffect, useRef, useState } from "react";

import Brand from "../components/Brand";
import { fetchApprovedVideos } from "../api/videos";
import { loadYouTubeIframeApi } from "../utils/loadYouTubeApi";

function formatTime(seconds) {
  const safe = Math.max(0, seconds);
  const minutes = Math.floor(safe / 60);
  const remaining = safe % 60;
  return `${minutes}:${String(remaining).padStart(2, "0")}`;
}

export default function VideoScreen({
  category,
  subcategories,
  secondsLeft,
  onParent,
  onComplete,
}) {
  const [videos, setVideos] = useState([]);
  const [videoIndex, setVideoIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [needsUnmute, setNeedsUnmute] = useState(true);
  const [playerReady, setPlayerReady] = useState(false);

  const containerRef = useRef(null);
  const playerRef = useRef(null);

  // Fetch the video list
  useEffect(() => {
    let isMounted = true;

    async function loadVideos() {
      setLoading(true);
      setError("");

      try {
        const results = await fetchApprovedVideos(category.id, subcategories);

        if (isMounted) {
          setVideos(results);
          setVideoIndex(0);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || "Unable to load videos");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadVideos();

    return () => {
      isMounted = false;
    };
  }, [category.id, subcategories]);

  // Create / recreate the player whenever the current video changes
  useEffect(() => {
    const currentVideo = videos[videoIndex];

    if (!currentVideo || !containerRef.current) {
      return undefined;
    }

    let isCancelled = false;
    let pollInterval = null;
    let hasEndedFired = false;

    async function setupPlayer() {
      try {
        const YT = await loadYouTubeIframeApi();

        if (isCancelled) return;

        if (playerRef.current) {
          playerRef.current.destroy();
          playerRef.current = null;
        }

        playerRef.current = new YT.Player(containerRef.current, {
          videoId: currentVideo.id,
          width: "100%",
          height: "100%",
          playerVars: {
            autoplay: 1,
            mute: 1,
            controls: 0,
            modestbranding: 1,
            rel: 0,
            fs: 0,
            disablekb: 1,
            playsinline: 1,
          },
          events: {
            onReady: (event) => {
              console.log("Player ready for video:", currentVideo.id);
              setPlayerReady(true);
              event.target.playVideo();

              // Fallback polling in case onStateChange never fires
              pollInterval = setInterval(() => {
                if (!playerRef.current || hasEndedFired) return;

                try {
                  const state = playerRef.current.getPlayerState();
                  const duration = playerRef.current.getDuration();
                  const currentTime = playerRef.current.getCurrentTime();

                  console.log(
                    "Polled state:",
                    state,
                    currentTime,
                    "/",
                    duration,
                  );

                  const isEndedByState = state === 0;
                  const isEndedByTime =
                    duration > 0 && currentTime >= duration - 0.5;

                  if (isEndedByState || isEndedByTime) {
                    hasEndedFired = true;
                    clearInterval(pollInterval);
                    handleVideoEnd();
                  }
                } catch (pollError) {
                  console.error("Polling error:", pollError);
                }
              }, 1000);
            },
            onStateChange: (event) => {
              console.log("Player state changed:", event.data);

              if (event.data === 0 && !hasEndedFired) {
                hasEndedFired = true;
                if (pollInterval) clearInterval(pollInterval);
                handleVideoEnd();
              }
            },
            onError: (event) => {
              console.error("Player error code:", event.data);
              setError(
                `This video could not play (error code ${event.data}). Skipping to next.`,
              );

              setTimeout(() => {
                if (!hasEndedFired) {
                  hasEndedFired = true;
                  if (pollInterval) clearInterval(pollInterval);
                  handleVideoEnd();
                }
              }, 1500);
            },
          },
        });
      } catch (err) {
        console.error("Failed to set up YouTube player:", err);
        setError("Unable to load the video player.");
      }
    }

    setupPlayer();

    return () => {
      isCancelled = true;
      if (pollInterval) clearInterval(pollInterval);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [videos, videoIndex]);

  function handleVideoEnd() {
    setVideoIndex((currentIndex) => {
      const nextIndex = currentIndex + 1;

      if (nextIndex < videos.length) {
        return nextIndex;
      }

      onComplete();
      return currentIndex;
    });
  }

  function unlockSound() {
    if (playerRef.current && playerRef.current.unMute) {
      playerRef.current.unMute();
      playerRef.current.playVideo();
    }

    setNeedsUnmute(false);
  }

  const currentVideo = videos[videoIndex];

  return (
    <main
      className="video-page"
      onClick={needsUnmute ? unlockSound : undefined}
    >
      <header className="video-header">
        <Brand light />

        <div className="header-actions">
          <div className="timer-pill">⏳ {formatTime(secondsLeft)}</div>
          <button className="parent-lock" onClick={onParent}>
            🔒
          </button>
        </div>
      </header>

      {loading && (
        <div className="video-status">
          <p>Loading videos…</p>
        </div>
      )}

      {!loading && error && (
        <div className="video-status">
          <p>{error}</p>
        </div>
      )}

      {!loading && !error && videos.length === 0 && (
        <div className="video-status">
          <p>No videos found for this topic yet.</p>
        </div>
      )}

      {!loading && currentVideo && (
        <div className="youtube-player-wrapper">
          <div ref={containerRef} className="youtube-mount-point" />
        </div>
      )}

      {needsUnmute && playerReady && currentVideo && (
        <div className="unmute-overlay">
          <div className="unmute-card">
            <span>🔊</span>
            <p>Tap anywhere to turn on sound</p>
          </div>
        </div>
      )}

      {!loading && currentVideo && (
        <div className="video-details">
          <span className="safe-badge">
            Video {videoIndex + 1} of {videos.length}
          </span>
          <h2>{currentVideo.title}</h2>
        </div>
      )}
    </main>
  );
}
