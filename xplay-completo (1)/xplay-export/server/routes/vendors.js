// Vendedores: CRUD
const express = require("express");
const mongoose = require("mongoose");
const { requireAdmin } = require("./auth");

const router = express.Router();

const vendorSchema = new mongoose.Schema(
  {
    ip: { type: String, required: true, maxlength: 60 },
    number: { type: String, required: true, maxlength: 30 },
    name: { type: String, required: true, maxlength: 120 },
    country: { type: String, required: true, maxlength: 60 },
  },
  { timestamps: true }
);
const Vendor = mongoose.model("Vendor", vendorSchema);

router.get("/", requireAdmin, async (_req, res, next) => {
  try { res.json(await Vendor.find().sort({ createdAt: -1 })); }
  catch (e) { next(e); }
});

router.post("/", requireAdmin, async (req, res, next) => {
  try {
    const { ip, number, name, country } = req.body || {};
    if (!ip || !number || !name || !country)
      return res.status(400).json({ error: "Campos requeridos: ip, number, name, country" });
    const v = await Vendor.create({ ip, number, name, country });
    res.status(201).json(v);
  } catch (e) { next(e); }
});

router.put("/:id", requireAdmin, async (req, res, next) => {
  try {
    const v = await Vendor.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!v) return res.status(404).json({ error: "No encontrado" });
    res.json(v);
  } catch (e) { next(e); }
});

router.delete("/:id", requireAdmin, async (req, res, next) => {
  try {
    const v = await Vendor.findByIdAndDelete(req.params.id);
    if (!v) return res.status(404).json({ error: "No encontrado" });
    res.json({ ok: true });
  } catch (e) { next(e); }
});

module.exports = router;
