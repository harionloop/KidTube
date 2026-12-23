/*
  Demo video source.

  Production implementation:
  Replace this with videos returned from YOUR backend.

  Example secure endpoint:
  GET /api/videos?category=science&subcategory=Space%20Facts

  Your backend should use YouTube Data API server-side only, filter
  approved channels, validate videos, cache results, and apply a blocklist.
*/

const SAFE_DEMO_VIDEO =
  "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4";

export function getApprovedVideo(category, subcategory) {
  return {
    id: `${category.id}-${subcategory.toLowerCase().replaceAll(" ", "-")}`,
    title: `${subcategory} Adventure`,
    category: category.id,
    subcategory,
    source: SAFE_DEMO_VIDEO,
    channelId: "approved-demo-channel",
  };
}
