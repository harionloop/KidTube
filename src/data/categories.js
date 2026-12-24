const rawCategories = [
  ["science", "Science", "🔬", "#c8efff"],
  ["art", "Art", "🎨", "#ffd5e3"],
  ["education", "Education", "📚", "#fff0af"],
  ["animals", "Animals", "🦁", "#d8f5c8"],
  ["music", "Music", "🎵", "#ead8ff"],
  ["sports", "Sports", "⚽", "#cceaff"],
  ["space", "Space", "🚀", "#d9d7ff"],
  ["nature", "Nature", "🌿", "#cef2d8"],
  ["crafts", "DIY Crafts", "✂️", "#ffe1b8"],
  ["cooking", "Cooking", "🧁", "#ffe0eb"],
  ["math", "Math", "🔢", "#ccf3ff"],
  ["coding", "Coding Basics", "💻", "#dce7ff"],
  ["history", "History", "🏛️", "#f6e3c6"],
  ["geography", "Geography", "🌍", "#cff1df"],
  ["languages", "Languages", "🗣️", "#ffe4ba"],
  ["stories", "Storytelling", "📖", "#f1d8ff"],
  ["puzzles", "Puzzles", "🧩", "#fff1b0"],
  ["dance", "Dance", "💃", "#ffd8ed"],
  ["fitness", "Yoga & Fitness", "🧘", "#cff4ef"],
  ["comedy", "Jokes & Comedy", "😄", "#fff5bd"],
  ["robotics", "Robotics", "🤖", "#d6e6fa"],
  ["ocean", "Ocean Life", "🐳", "#c9f1ff"],
  ["dinosaurs", "Dinosaurs", "🦕", "#ddf1ba"],
  ["weather", "Weather", "🌦️", "#dceaff"],
];

const subcategorySuffixes = [
  "Basics", "Fun Facts", "For Kids", "Adventures", "Secrets",
  "Discoveries", "Magic", "Heroes", "Time", "Exploration"
];

export const CATEGORIES = rawCategories.map(([id, name, icon, color]) => {
  // Dynamically create exactly 10 subcategories per category
  const subs = subcategorySuffixes.map(suffix => `${name} ${suffix}`);
  return { id, name, icon, color, subs };
});
