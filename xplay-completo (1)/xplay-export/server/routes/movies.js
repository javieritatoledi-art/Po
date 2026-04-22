// Películas: CRUD + upload (multer)
const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const mongoose = require("mongoose");
const { requireAdmin } = require("./auth");

const router = express.Router();

const movieSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, maxlength: 200 },
    description: { type: String, default: "", maxlength: 4000 },
    category: { type: String, default: "general", maxlength: 80 },
    videoUrl: { type: String, required: true },
    posterUrl: { type: String, default: "" },
  },
  { timestamps: true }
);
const Movie = mongoose.model("Movie", movieSchema);

// Multer storage
const storage = multer.diskStorage({
  destination: (_req, file, cb) => {
    const dir =
      file.fieldname === "video"
        ? path.join(__dirname, "..", "uploads", "movies")
        : path.join(__dirname, "..", "uploads", "images");
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (_req, file, cb) => {
    const safe = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_");
    cb(null, `${Date.now()}-${safe}`);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 * 1024 }, // 2GB
});

router.get("/", async (_req, res, next) => {
  try {
    const movies = await Movie.find().sort({ createdAt: -1 });
    res.json(movies);
  } catch (e) { next(e); }
});

router.get("/:id", async (req, res, next) => {
  try {
    const m = await Movie.findById(req.params.id);
    if (!m) return res.status(404).json({ error: "No encontrada" });
    res.json(m);
  } catch (e) { next(e); }
});

router.post(
  "/",
  requireAdmin,
  upload.fields([{ name: "video", maxCount: 1 }, { name: "poster", maxCount: 1 }]),
  async (req, res, next) => {
    try {
      const { title, description, category } = req.body;
      if (!title) return res.status(400).json({ error: "Título requerido" });
      const videoFile = req.files?.video?.[0];
      const posterFile = req.files?.poster?.[0];
      if (!videoFile) return res.status(400).json({ error: "Video requerido" });

      const base = process.env.PUBLIC_BASE_URL || "";
      const videoUrl = `${base}/uploads/movies/${videoFile.filename}`;
      const posterUrl = posterFile
        ? `${base}/uploads/images/${posterFile.filename}`
        : "";

      const m = await Movie.create({ title, description, category, videoUrl, posterUrl });
      res.status(201).json(m);
    } catch (e) { next(e); }
  }
);

router.delete("/:id", requireAdmin, async (req, res, next) => {
  try {
    const m = await Movie.findByIdAndDelete(req.params.id);
    if (!m) return res.status(404).json({ error: "No encontrada" });
    // Borrar archivos físicos
    [m.videoUrl, m.posterUrl].filter(Boolean).forEach((url) => {
      const rel = url.split("/uploads/")[1];
      if (!rel) return;
      const p = path.join(__dirname, "..", "uploads", rel);
      fs.promises.unlink(p).catch(() => {});
    });
    res.json({ ok: true });
  } catch (e) { next(e); }
});

module.exports = router;
