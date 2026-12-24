import "dotenv/config";
import express from "express";
import cors from "cors";
import { fetchApprovedVideos } from "./youtube.js";

const app = express();
const PORT = Number(process.env.PORT || 5000);

const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  "http://127.0.0.1:5173",
  "http://127.0.0.1:5174",
];

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) {
        return callback(null, true);
      }

      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      console.log("Blocked browser origin:", origin);
      return callback(new Error(`CORS blocked origin: ${origin}`));
    },
    methods: ["GET", "OPTIONS"],
    allowedHeaders: ["Content-Type"],
    credentials: false,
  })
);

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
  });
});

// ! For Single subcategory
// app.get("/api/videos", async (req, res) => {
//   try {
//     const category = String(req.query.category || "").trim();
//     const subcategory = String(req.query.subcategory || "").trim();

//     if (!category || !subcategory) {
//       return res.status(400).json({
//         error: "category and subcategory are required",
//       });
//     }

//     const videos = await fetchApprovedVideos({
//       category,
//       subcategory,
//     });

//     return res.json({
//       category,
//       subcategory,
//       videos,
//     });
//   } catch (error) {
//     console.error(
//       "YouTube request failed:",
//       error.response?.data || error.message
//     );

//     return res.status(500).json({
//       error: "Unable to fetch videos",
//       details: error.response?.data?.error?.message || error.message,
//     });
//   }
// });

// ! For Multiple Subcategories
app.get("/api/videos", async (req, res) => {
  try {
    const category = String(req.query.category || "").trim();
    // Look for subcategories instead of subcategory
    const subcategories = String(req.query.subcategories || "").trim();

    if (!category || !subcategories) {
      return res.status(400).json({
        error: "category and subcategories are required",
      });
    }

    const videos = await fetchApprovedVideos({
      category,
      subcategories, // Pass it down to youtube.js
    });

    return res.json({
      category,
      subcategories,
      videos,
    });
  } catch (error) {
    console.error(
      "YouTube request failed:",
      error.response?.data || error.message
    );

    return res.status(500).json({
      error: "Unable to fetch videos",
      details: error.response?.data?.error?.message || error.message,
    });
  }
});


app.use((error, req, res, next) => {
  if (error.message?.startsWith("CORS blocked")) {
    return res.status(403).json({
      error: error.message,
    });
  }

  return next(error);
});

app.use((req, res) => {
  res.status(404).json({
    error: "Route not found",
  });
});

app.listen(PORT, "127.0.0.1", () => {
  console.log(`KidTube server running at http://localhost:${PORT}`);
});
