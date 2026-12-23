// import "dotenv/config";

// import cors from "cors";
// import express from "express";
// import rateLimit from "express-rate-limit";

// import { fetchApprovedVideos } from "./youtube.js";
// import {
//   getCachedVideos,
//   setCachedVideos,
//   clearCache,
//   getCacheStats,
// } from "./cache.js";

// const app = express();
// const PORT = Number(process.env.PORT || 5000);

// if (!process.env.YOUTUBE_API_KEY) {
//   console.warn(
//     "WARNING: YOUTUBE_API_KEY is missing. Video requests will fail."
//   );
// }

// const allowedOrigins = [
//   "http://localhost:5173",
//   "http://localhost:5174",
//   "http://127.0.0.1:5173",
//   "http://127.0.0.1:5174",
// ];

// app.use(
//   cors({
//     origin(origin, callback) {
//       // Allows requests such as curl or server-side requests
//       if (!origin) {
//         return callback(null, true);
//       }

//       if (allowedOrigins.includes(origin)) {
//         return callback(null, true);
//       }

//       return callback(new Error(`CORS blocked origin: ${origin}`));
//     },
//     methods: ["GET", "POST", "OPTIONS"],
//   })
// );


// app.use(express.json({ limit: "20kb" }));

// const videoRateLimiter = rateLimit({
//   windowMs: 60 * 1000,
//   limit: 30,
//   standardHeaders: true,
//   legacyHeaders: false,
//   message: {
//     error: "Too many video requests. Please try again later.",
//   },
// });

// function cleanParameter(value, maxLength = 80) {
//   return String(value || "")
//     .replace(/[<>]/g, "")
//     .replace(/\s+/g, " ")
//     .trim()
//     .slice(0, maxLength);
// }

// function validateParameter(value) {
//   return value.length >= 1 && value.length <= 80;
// }

// function createCacheKey(category, subcategory) {
//   return `videos:${category.toLowerCase()}:${subcategory.toLowerCase()}`;
// }

// app.get("/health", (req, res) => {
//   res.json({
//     ok: true,
//     service: "kidtube-server",
//     cache: getCacheStats(),
//     timestamp: new Date().toISOString(),
//   });
// });

// app.get("/", (req, res) => {
//   res.json({
//     ok: true,
//     service: "KidTube API",
//     message: "Server is running",
//   });
// });


// app.get("/api/videos", videoRateLimiter, async (req, res) => {
//   try {
//     const category = cleanParameter(req.query.category);
//     const subcategory = cleanParameter(req.query.subcategory);

//     if (!validateParameter(category) || !validateParameter(subcategory)) {
//       return res.status(400).json({
//         error: "category and subcategory are required.",
//       });
//     }

//     const cacheKey = createCacheKey(category, subcategory);
//     const cachedVideos = getCachedVideos(cacheKey);

//     if (cachedVideos) {
//       return res.json({
//         source: "cache",
//         category,
//         subcategory,
//         videos: cachedVideos,
//       });
//     }

//     const videos = await fetchApprovedVideos({
//       category,
//       subcategory,
//     });

//     setCachedVideos(cacheKey, videos);

//     return res.json({
//       source: "youtube",
//       category,
//       subcategory,
//       videos,
//     });
//   } catch (error) {
//   console.error(
//     "GET /api/videos failed:",
//     error.response?.data || error.message
//   );

//   const youtubeError = error.response?.data?.error;

//   return res.status(youtubeError?.code || 500).json({
//     error: youtubeError?.message || "Unable to fetch approved videos.",
//     details: youtubeError?.errors || [],
//   });
// }
// });

// /*
//   Parent/admin-only endpoint for development.

//   Do not expose this publicly without authentication.
// */
// app.post("/api/admin/cache/clear", (req, res) => {
//   clearCache();

//   return res.json({
//     success: true,
//     message: "Video cache cleared.",
//   });
// });

// app.use((req, res) => {
//   res.status(404).json({
//     error: "Route not found.",
//   });
// });

// app.listen(PORT, () => {
//   console.log(`KidTube server running at http://localhost:${PORT}`);
// });

// console.log({
//   port: PORT,
//   hasYoutubeKey: Boolean(process.env.YOUTUBE_API_KEY),
//   clientOrigin: process.env.CLIENT_ORIGIN,
// });


import "dotenv/config";
import express from "express";
import cors from "cors";

const app = express();
const PORT = Number(process.env.PORT || 5000);

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    ok: true,
    message: "KidTube server is running",
  });
});

app.get("/health", (req, res) => {
  res.json({
    ok: true,
    message: "Health check passed",
    port: PORT,
  });
});

app.get("/api/videos", async (req, res) => {
  try {
    const category = String(req.query.category || "").trim();
    const subcategory = String(req.query.subcategory || "").trim();

    if (!category || !subcategory) {
      return res.status(400).json({
        error: "category and subcategory are required",
      });
    }

    const videos = await fetchApprovedVideos({
      category,
      subcategory,
    });

    return res.json({
      category,
      subcategory,
      videos,
    });
  } catch (error) {
    console.error(
      "YouTube API error:",
      error.response?.data || error.message
    );

    return res.status(500).json({
      error: "Could not fetch approved YouTube videos",
      details: error.response?.data?.error?.message || error.message,
    });
  }
});


app.use((req, res) => {
  res.status(404).json({
    error: "Route not found",
  });
});

const server = app.listen(PORT, "127.0.0.1", () => {
  console.log(`KidTube server running at http://127.0.0.1:${PORT}`);
});

server.on("error", (error) => {
  console.error("Server error:", error);
});

process.on("uncaughtException", (error) => {
  console.error("Uncaught exception:", error);
});

process.on("unhandledRejection", (error) => {
  console.error("Unhandled rejection:", error);
});
