// ! Single Subcategory Pass

// const API_BASE_URL = "http://127.0.0.1:5000";

// export async function fetchApprovedVideos(category, subcategory) {
//   const params = new URLSearchParams({
//     category,
//     subcategory,
//   });

//   const response = await fetch(
//     `${API_BASE_URL}/api/videos?${params.toString()}`
//   );

//   if (!response.ok) {
//     const errorBody = await response.json().catch(() => ({}));
//     throw new Error(errorBody.error || "Unable to load videos");
//   }

//   const data = await response.json();
//   return data.videos || [];
// }

// Multiple Subcategory pass

const API_BASE_URL = "http://127.0.0.1:5000";

// subcategories is now an array
export async function fetchApprovedVideos(categoryId, subcategoriesArray) {
  const params = new URLSearchParams({
    category: categoryId,
    // Join array into a single comma-separated string
    subcategories: subcategoriesArray.join(","),
  });

  const response = await fetch(`${API_BASE_URL}/api/videos?${params.toString()}`);

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    throw new Error(errorBody.error || "Unable to load videos");
  }

  const data = await response.json();
  return data.videos || [];
}
