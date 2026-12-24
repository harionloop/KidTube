import { google } from "googleapis";

const youtube = google.youtube({
  version: "v3",
  auth: process.env.YOUTUBE_API_KEY,
});

function parseDuration(duration) {
  const match = String(duration || "").match(
    /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/
  );

  if (!match) return 0;

  return (
    Number(match[1] || 0) * 3600 +
    Number(match[2] || 0) * 60 +
    Number(match[3] || 0)
  );
}

function cleanText(value) {
  return String(value || "")
    .replace(/[<>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 150);
}

/*
  TEMPORARY TEST MODE:
  Channel whitelist filtering is disabled below so you can confirm
  the YouTube API + frontend integration works end to end.

  Before using this with real children, re-enable the whitelist
  filtering (see commented code) and remove open search.
*/

// ! FOR SINGLE SUBCATEGORY

// export async function fetchApprovedVideos({
//   category,
//   subcategory,
// }) {
//   // --- ORIGINAL WHITELIST LOGIC (disabled for now) ---
//   // const channelIds = getApprovedChannelIds(category);
//   // const allSearchResults = [];
//   // for (const channelId of channelIds) {
//   //   const searchResponse = await youtube.search.list({
//   //     part: ["snippet"],
//   //     channelId,
//   //     q: `#shorts ${category} ${subcategory}`,
//   //     type: ["video"],
//   //     videoDuration: "short",
//   //     videoEmbeddable: "true",
//   //     safeSearch: "strict",
//   //     maxResults: 10,
//   //     order: "relevance",
//   //   });
//   //   allSearchResults.push(...(searchResponse.data.items || []));
//   // }

//   const searchResponse = await youtube.search.list({
//     part: ["snippet"],
//     q: `${category} ${subcategory} kids`,
//     type: ["video"],
//     videoDuration: "short",
//     videoEmbeddable: "true",
//     safeSearch: "strict",
//     maxResults: 15,
//     order: "relevance",
//   });

//   const searchItems = searchResponse.data.items || [];

//   const videoIds = searchItems
//     .map((item) => item.id?.videoId)
//     .filter(Boolean);

//   if (!videoIds.length) {
//     return [];
//   }

//   const detailResponse = await youtube.videos.list({
//     part: ["snippet", "contentDetails", "status"],
//     id: videoIds,
//   });

//   const maximumDuration = Number(
//     process.env.MAX_VIDEO_DURATION_SECONDS || 180
//   );

//   return (detailResponse.data.items || [])
//     .filter((video) => {
//       const duration = parseDuration(video.contentDetails?.duration);

//       return (
//         video.status?.embeddable === true &&
//         video.status?.privacyStatus === "public" &&
//         duration > 0 &&
//         duration <= maximumDuration
//       );
//     })
//     .map((video) => ({
//       id: video.id,
//       title: cleanText(video.snippet?.title),
//       channelId: video.snippet?.channelId,
//       channelTitle: cleanText(video.snippet?.channelTitle),
//       thumbnail:
//         video.snippet?.thumbnails?.medium?.url ||
//         video.snippet?.thumbnails?.default?.url ||
//         "",
//       durationSeconds: parseDuration(video.contentDetails?.duration),
//       embedUrl: `https://www.youtube-nocookie.com/embed/${video.id}`,
//     }));
// }

// ! FOR MULTIPLE SUBCATEGORIES

export async function fetchApprovedVideos({ category, subcategories }) {
  // Split the string back into an array (e.g. "Space Facts,Planets" -> ["Space Facts", "Planets"])
  // We strictly slice(0, 3) on the backend so a malicious user cannot force us to drain our API quota by sending 100 topics.
  const subList = subcategories.split(",").map(s => s.trim()).filter(Boolean).slice(0, 3);

  const allSearchResults = [];

  // Loop through selected subcategories
  for (const sub of subList) {
    const searchResponse = await youtube.search.list({
      part: ["snippet"],
      q: `${category} ${sub} kids`,
      type: ["video"],
      videoDuration: "short",
      videoEmbeddable: "true",
      safeSearch: "strict",
      maxResults: 5, // Dropped to 5 per topic to save quota & time
      order: "relevance",
    });

    allSearchResults.push(...(searchResponse.data.items || []));
  }

  const videoIds = allSearchResults.map((item) => item.id?.videoId).filter(Boolean);

  if (!videoIds.length) return [];

  const detailResponse = await youtube.videos.list({
    part: ["snippet", "contentDetails", "status"],
    id: videoIds,
  });

  const maximumDuration = Number(process.env.MAX_VIDEO_DURATION_SECONDS || 180);

  const finalVideos = (detailResponse.data.items || [])
    .filter((video) => {
      const duration = parseDuration(video.contentDetails?.duration);
      return (
        video.status?.embeddable === true &&
        video.status?.privacyStatus === "public" &&
        duration > 0 &&
        duration <= maximumDuration
      );
    })
    .map((video) => ({
      id: video.id,
      title: cleanText(video.snippet?.title),
      channelId: video.snippet?.channelId,
      channelTitle: cleanText(video.snippet?.channelTitle),
      thumbnail: video.snippet?.thumbnails?.medium?.url || video.snippet?.thumbnails?.default?.url || "",
      durationSeconds: parseDuration(video.contentDetails?.duration),
      embedUrl: `https://www.youtube-nocookie.com/embed/${video.id}`,
    }));

  // Shuffle the final merged list so mixed topics play in a random order
  return finalVideos.sort(() => Math.random() - 0.5);
}
