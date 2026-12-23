// // /*
// //   Only channels listed here can provide videos to KidTube.

// //   YouTube channel IDs usually look like:
// //   UCxxxxxxxxxxxxxxxxxxxxxx

// //   Do not use channel names here because names can change.
// // */

// // export const APPROVED_CHANNELS = {
// //   science: [
// //     "UC_REPLACE_WITH_SCIENCE_CHANNEL_ID",
// //   ],

// //   art: [
// //     "UC_REPLACE_WITH_ART_CHANNEL_ID",
// //   ],

// //   education: [
// //     "UC_REPLACE_WITH_EDUCATION_CHANNEL_ID",
// //   ],

// //   animals: [
// //     "UC_REPLACE_WITH_ANIMALS_CHANNEL_ID",
// //   ],

// //   space: [
// //     "UC_REPLACE_WITH_SPACE_CHANNEL_ID",
// //   ],

// //   nature: [
// //     "UC_REPLACE_WITH_NATURE_CHANNEL_ID",
// //   ],

// //   math: [
// //     "UC_REPLACE_WITH_MATH_CHANNEL_ID",
// //   ],

// //   coding: [
// //     "UC_REPLACE_WITH_CODING_CHANNEL_ID",
// //   ],

// //   ocean: [
// //     "UC_REPLACE_WITH_OCEAN_CHANNEL_ID",
// //   ],

// //   dinosaurs: [
// //     "UC_REPLACE_WITH_DINOSAUR_CHANNEL_ID",
// //   ],

// //   default: [
// //     "UC_REPLACE_WITH_GENERAL_EDUCATION_CHANNEL_ID",
// //   ],
// // };

// // /*
// //   Videos that must never be returned.

// //   Add IDs here if:
// //   - content changes
// //   - a parent reports a problem
// //   - moderation detects an issue
// // */
// // export const BLOCKED_VIDEO_IDS = new Set([
// //   // "videoIdToBlock",
// // ]);

// // /*
// //   Channels that must never be queried or returned.
// // */
// // export const BLOCKED_CHANNEL_IDS = new Set([
// //   // "UC_channel_to_block",
// // ]);

// // export function getApprovedChannelIds(categoryId) {
// //   const categoryChannels = APPROVED_CHANNELS[categoryId];

// //   if (categoryChannels?.length) {
// //     return categoryChannels.filter(
// //       (channelId) => !BLOCKED_CHANNEL_IDS.has(channelId)
// //     );
// //   }

// //   return APPROVED_CHANNELS.default.filter(
// //     (channelId) => !BLOCKED_CHANNEL_IDS.has(channelId)
// //   );
// // }

// export const APPROVED_CHANNELS = {
//   science: [
//     "REPLACE_WITH_APPROVED_SCIENCE_CHANNEL_ID",
//   ],

//   art: [
//     "REPLACE_WITH_APPROVED_ART_CHANNEL_ID",
//   ],

//   animals: [
//     "REPLACE_WITH_APPROVED_ANIMAL_CHANNEL_ID",
//   ],

//   default: [
//     "REPLACE_WITH_APPROVED_EDUCATION_CHANNEL_ID",
//   ],
// };

// export const BLOCKED_VIDEO_IDS = new Set([]);

// export const BLOCKED_CHANNEL_IDS = new Set([]);

// export function getApprovedChannelIds(category) {
//   const channels =
//     APPROVED_CHANNELS[category] || APPROVED_CHANNELS.default;

//   return channels.filter(
//     (channelId) => !BLOCKED_CHANNEL_IDS.has(channelId)
//   );
// }


export const APPROVED_CHANNELS = {
  science: [
    "REPLACE_WITH_APPROVED_SCIENCE_CHANNEL_ID",
  ],

  art: [
    "REPLACE_WITH_APPROVED_ART_CHANNEL_ID",
  ],

  animals: [
    "REPLACE_WITH_APPROVED_ANIMAL_CHANNEL_ID",
  ],

  default: [
    "REPLACE_WITH_APPROVED_EDUCATION_CHANNEL_ID",
  ],
};

export const BLOCKED_VIDEO_IDS = new Set([]);

export const BLOCKED_CHANNEL_IDS = new Set([]);

export function getApprovedChannelIds(category) {
  const channels =
    APPROVED_CHANNELS[category] || APPROVED_CHANNELS.default;

  return channels.filter(
    (channelId) => !BLOCKED_CHANNEL_IDS.has(channelId)
  );
}
