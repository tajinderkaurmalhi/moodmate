const express = require("express");
const Gratitude = require("../models/Gratitude");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

/* ================= SAVE GRATITUDE ================= */
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { gratitude } = req.body;

    if (!gratitude || !gratitude.trim()) {
      return res.status(400).json({ message: "Gratitude required" });
    }

    const newEntry = new Gratitude({
      user: req.user.id,
      gratitude,
    });

    await newEntry.save();
    res.json(newEntry);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

/* ============ TODAY + YESTERDAY GRATITUDES ============ */
router.get("/recent", authMiddleware, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);

    const gratitudes = await Gratitude.find({
      user: req.user.id,
      createdAt: { $gte: yesterday },
    }).sort({ createdAt: -1 });

    res.json(gratitudes);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

/* ================= ALL GRATITUDES ================= */
router.get("/all", authMiddleware, async (req, res) => {
  try {
    const gratitudes = await Gratitude.find({
      user: req.user.id,
    }).sort({ createdAt: -1 });

    res.json(gratitudes);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
