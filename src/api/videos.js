const API_BASE_URL = "http://localhost:5000";

export async function fetchApprovedVideos(categoryId, subcategory) {
  const params = new URLSearchParams({
    category: categoryId,
    subcategory,
  });

  const response = await fetch(
    `${API_BASE_URL}/api/videos?${params.toString()}`
  );

  if (!response.ok) {
    throw new Error("Could not load approved videos.");
  }

  const data = await response.json();

  return data.videos || [];
}
