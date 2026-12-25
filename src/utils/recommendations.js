// A simple mapping to suggest complementary topics based on watched categories
const RECOMMENDATION_MAP = {
  science: [
    { catId: "robotics", sub: "How Robots Work", reason: "Because they like Science" },
    { catId: "space", sub: "Planets", reason: "Because they like Science" },
    { catId: "math", sub: "Patterns", reason: "Because they like Science" }
  ],
  art: [
    { catId: "crafts", sub: "Paper Crafts", reason: "Because they like Art" },
    { catId: "music", sub: "Rhythm", reason: "Because they like Art" }
  ],
  animals: [
    { catId: "nature", sub: "Forests", reason: "Because they like Animals" },
    { catId: "ocean", sub: "Coral Reefs", reason: "Because they like Animals" }
  ],
  space: [
    { catId: "science", sub: "Forces & Motion", reason: "Because they like Space" }
  ],
  coding: [
    { catId: "math", sub: "Logic", reason: "Because they like Coding" },
    { catId: "robotics", sub: "AI Basics", reason: "Because they like Coding" }
  ],
  default: [
    { catId: "stories", sub: "Fables", reason: "A great topic to discover" },
    { catId: "puzzles", sub: "Logic Puzzles", reason: "Great for brain training" },
    { catId: "education", sub: "Fun Facts", reason: "Expand their knowledge" }
  ]
};

export function generateSuggestions(history) {
  // 1. Find top watched category
  const categoryCounts = history.reduce((acc, video) => {
    acc[video.categoryId] = (acc[video.categoryId] || 0) + 1;
    return acc;
  }, {});

  const sortedCats = Object.entries(categoryCounts).sort((a, b) => b[1] - a[1]);
  const topCatId = sortedCats.length > 0 ? sortedCats[0][0] : "default";

  // 2. Get suggestions based on top category
  let suggestions = RECOMMENDATION_MAP[topCatId] || RECOMMENDATION_MAP.default;

  // 3. Filter out topics the child has already watched recently
  const recentlyWatchedSubs = history.map(h => h.subcategory);

  return suggestions.filter(s => !recentlyWatchedSubs.some(watched => watched.includes(s.sub)));
}
