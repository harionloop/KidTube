// import { google } from "googleapis";

// import { getApprovedChannelIds } from "./approvedChannels.js";
// import { isVideoBlocked } from "./moderation.js";

// const youtube = google.youtube({
//   version: "v3",
//   auth: process.env.YOUTUBE_API_KEY,
// });

// function getMaximumDuration() {
//   const configuredValue = Number(
//     process.env.MAX_VIDEO_DURATION_SECONDS || 90
//   );

//   if (!Number.isFinite(configuredValue) || configuredValue <= 0) {
//     return 90;
//   }

//   return Math.min(configuredValue, 240);
// }

// export function parseIsoDuration(duration) {
//   const match = String(duration || "").match(
//     /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/
//   );

//   if (!match) {
//     return 0;
//   }

//   const hours = Number(match[1] || 0);
//   const minutes = Number(match[2] || 0);
//   const seconds = Number(match[3] || 0);

//   return hours * 60 * 60 + minutes * 60 + seconds;
// }

// function cleanText(value, maxLength = 120) {
//   return String(value || "")
//     .replace(/[<>]/g, "")
//     .replace(/\s+/g, " ")
//     .trim()
//     .slice(0, maxLength);
// }

// function uniqueById(items) {
//   const seen = new Set();

//   return items.filter((item) => {
//     if (seen.has(item.id)) {
//       return false;
//     }

//     seen.add(item.id);
//     return true;
//   });
// }

// async function searchChannel({
//   channelId,
//   category,
//   subcategory,
// }) {
//   /*
//     videoDuration=short means YouTube considers it under 4 minutes.
//     We apply our own stricter duration validation later.
//   */

//   const query = `#shorts ${category} ${subcategory}`;

//   const response = await youtube.search.list({
//     part: ["snippet"],
//     channelId,
//     q: query,
//     type: ["video"],
//     videoDuration: "short",
//     videoEmbeddable: "true",
//     safeSearch: "strict",
//     order: "relevance",
//     maxResults: 25,
//   });

//   return response.data.items || [];
// }

// async function getVideoDetails(videoIds) {
//   if (!videoIds.length) {
//     return [];
//   }

//   const response = await youtube.videos.list({
//     part: ["snippet", "contentDetails", "status"],
//     id: videoIds,
//     maxResults: videoIds.length,
//   });

//   return response.data.items || [];
// }

// function convertVideo(video) {
//   const durationSeconds = parseIsoDuration(
//     video.contentDetails?.duration
//   );

//   const thumbnail =
//     video.snippet?.thumbnails?.medium?.url ||
//     video.snippet?.thumbnails?.high?.url ||
//     video.snippet?.thumbnails?.default?.url ||
//     "";

//   return {
//     id: video.id,
//     title: cleanText(video.snippet?.title, 150),
//     description: cleanText(video.snippet?.description, 300),
//     channelId: video.snippet?.channelId,
//     channelTitle: cleanText(video.snippet?.channelTitle, 120),
//     publishedAt: video.snippet?.publishedAt || null,
//     thumbnail,
//     durationSeconds,
//     embedUrl: `https://www.youtube-nocookie.com/embed/${video.id}`,
//   };
// }

// function validateVideo(video) {
//   const maximumDuration = getMaximumDuration();
//   const durationSeconds = parseIsoDuration(
//     video.contentDetails?.duration
//   );

//   const embeddable = video.status?.embeddable === true;
//   const publicStatus = video.status?.privacyStatus === "public";
//   const hasDuration = durationSeconds > 0;
//   const shortEnough = durationSeconds <= maximumDuration;
//   const blocked = isVideoBlocked(video);

//   const regionBlocked =
//     video.contentDetails?.regionRestriction?.blocked?.length > 0;

//   return (
//     embeddable &&
//     publicStatus &&
//     hasDuration &&
//     shortEnough &&
//     !blocked &&
//     !regionBlocked
//   );
// }

// export async function fetchApprovedVideos({
//   category,
//   subcategory,
// }) {
//   const channelIds = getApprovedChannelIds(category);

//   if (!channelIds.length) {
//     return [];
//   }

//   const searchResults = await Promise.all(
//     channelIds.map(async (channelId) => {
//       try {
//         return await searchChannel({
//           channelId,
//           category,
//           subcategory,
//         });
//       } catch (error) {
//         console.error(
//           `Search failed for channel ${channelId}:`,
//           error.message
//         );

//         return [];
//       }
//     })
//   );

//   const searchItems = searchResults.flat();

//   const videoIds = uniqueById(
//     searchItems
//       .map((item) => item.id?.videoId)
//       .filter(Boolean)
//       .map((id) => ({ id }))
//   ).map((item) => item.id);

//   if (!videoIds.length) {
//     return [];
//   }

//   const details = await getVideoDetails(videoIds);

//   const validVideos = details
//     .filter(validateVideo)
//     .map(convertVideo);

//   /*
//     Shuffle the result order so the same first video is not always shown.
//     This is not algorithmic personalization.
//   */
//   return validVideos.sort(() => Math.random() - 0.5);
// }


import { google } from "googleapis";
import {
  getApprovedChannelIds,
  BLOCKED_VIDEO_IDS,
  BLOCKED_CHANNEL_IDS,
} from "./approvedChannels.js";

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

export async function fetchApprovedVideos({
  category,
  subcategory,
}) {
  const channelIds = getApprovedChannelIds(category);

  const allSearchResults = [];

  for (const channelId of channelIds) {
    const searchResponse = await youtube.search.list({
      part: ["snippet"],
      channelId,
      q: `#shorts ${category} ${subcategory}`,
      type: ["video"],
      videoDuration: "short",
      videoEmbeddable: "true",
      safeSearch: "strict",
      maxResults: 10,
      order: "relevance",
    });

    allSearchResults.push(...(searchResponse.data.items || []));
  }

  const videoIds = allSearchResults
    .map((item) => item.id?.videoId)
    .filter(Boolean)
    .filter((id) => !BLOCKED_VIDEO_IDS.has(id));

  if (!videoIds.length) {
    return [];
  }

  const detailResponse = await youtube.videos.list({
    part: ["snippet", "contentDetails", "status"],
    id: videoIds,
  });

  const maximumDuration = Number(
    process.env.MAX_VIDEO_DURATION_SECONDS || 90
  );

  return (detailResponse.data.items || [])
    .filter((video) => {
      const channelId = video.snippet?.channelId;
      const duration = parseDuration(video.contentDetails?.duration);

      return (
        video.status?.embeddable === true &&
        video.status?.privacyStatus === "public" &&
        duration > 0 &&
        duration <= maximumDuration &&
        !BLOCKED_CHANNEL_IDS.has(channelId)
      );
    })
    .map((video) => ({
      id: video.id,
      title: cleanText(video.snippet?.title),
      channelId: video.snippet?.channelId,
      channelTitle: cleanText(video.snippet?.channelTitle),
      thumbnail:
        video.snippet?.thumbnails?.medium?.url ||
        video.snippet?.thumbnails?.default?.url ||
        "",
      durationSeconds: parseDuration(video.contentDetails?.duration),
      embedUrl: `https://www.youtube-nocookie.com/embed/${video.id}`,
    }));
}
