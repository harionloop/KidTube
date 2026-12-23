import {
  BLOCKED_CHANNEL_IDS,
  BLOCKED_VIDEO_IDS,
} from "./approvedChannels.js";

const BLOCKED_TERMS = [
  "violence",
  "violent",
  "weapon",
  "weapons",
  "blood",
  "scary",
  "horror",
  "prank",
  "challenge",
  "dangerous",
  "fight",
  "fighting",
  "war",
  "gore",
  "inappropriate",
  "adult",
  "dating",
  "gambling",
  "drugs",
  "alcohol",
  "cursing",
  "curse words",
];

function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export function containsBlockedTerm(text) {
  const normalized = normalizeText(text);

  return BLOCKED_TERMS.some((term) => normalized.includes(term));
}

export function isVideoBlocked(video) {
  const videoId = video.id;
  const channelId = video.snippet?.channelId;

  const title = video.snippet?.title || "";
  const description = video.snippet?.description || "";

  if (BLOCKED_VIDEO_IDS.has(videoId)) {
    return true;
  }

  if (BLOCKED_CHANNEL_IDS.has(channelId)) {
    return true;
  }

  if (containsBlockedTerm(`${title} ${description}`)) {
    return true;
  }

  return false;
}
