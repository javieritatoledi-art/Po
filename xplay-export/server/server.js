// XPlay backend — Express + MongoDB + Multer
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const mongoose = require("mongoose");

const moviesRouter = require("./routes/movies");
const vendorsRouter = require("./routes/vendors");
const authRouter = require("./routes/auth");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: "10mb" }));

// Servir archivos subidos
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Health
app.get("/", (_req, res) => res.json({ ok: true, service: "xplay-server" }));

// Rutas
app.use("/api/auth", authRouter);
app.use("/api/movies", moviesRouter);
app.use("/api/vendors", vendorsRouter);

// Error handler
app.use((err, _req, res, _next) => {
  console.error("[XPlay]", err);
  res.status(err.status || 500).json({ error: err.message || "Server error" });
});

mongoose
  .connect(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/xplay")
  .then(() => {
    console.log("[XPlay] MongoDB conectado");
    app.listen(PORT, () => console.log(`[XPlay] Backend en http://localhost:${PORT}`));
  })
  .catch((e) => {
    console.error("[XPlay] Error MongoDB:", e.message);
    process.exit(1);
  });
