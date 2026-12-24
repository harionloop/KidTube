let youtubeApiPromise = null;

export function loadYouTubeIframeApi() {
  if (youtubeApiPromise) {
    return youtubeApiPromise;
  }

  youtubeApiPromise = new Promise((resolve, reject) => {
    if (window.YT && window.YT.Player) {
      resolve(window.YT);
      return;
    }

    const existingScript = document.getElementById("youtube-iframe-api");

    if (!existingScript) {
      const script = document.createElement("script");
      script.id = "youtube-iframe-api";
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      document.body.appendChild(script);
    }

    window.onYouTubeIframeAPIReady = () => {
      resolve(window.YT);
    };

    setTimeout(() => {
      if (!window.YT) {
        reject(new Error("YouTube IFrame API failed to load"));
      }
    }, 10000);
  });

  return youtubeApiPromise;
}
