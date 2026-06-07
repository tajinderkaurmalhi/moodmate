const express = require("express");
const router = express.Router();
const Mood = require("../models/Mood");
const authMiddleware = require("../middleware/authMiddleware");

/* =========================
   ADD MOOD (Corrected Route)
========================= */
/* =========================
   ADD MOOD (Corrected & Merged)
========================= */
router.post("/add", authMiddleware, async (req, res) => {
  try {
    const { mood, moodScore, note } = req.body;

    if (!mood || !moodScore) {
      return res.status(400).json({ success: false, message: "Mood and Score are required" });
    }

    // 🕒 Aaj da date range (Midnight to Midnight)
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    // Check karo ki aaj entry exist kardi hai?
    const existingMood = await Mood.findOne({
      userId: req.user.id,
      date: { $gte: startOfDay, $lte: endOfDay }
    });

    if (existingMood) {
      return res.status(400).json({ 
        success: false, 
        message: "Aap aaj ka mood pehle hi log kar chuke ho!" 
      });
    }

    const newMood = new Mood({
      userId: req.user.id,
      mood,
      moodScore,
      note,
      date: new Date(),
    });

    await newMood.save();
    res.status(201).json({ success: true, message: "Mood saved!", mood: newMood });

  } catch (error) {
    console.error("❌ Error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
});
/* =========================
   GET LOGGED-IN USER MOODS
========================= */
router.get("/my-moods", authMiddleware, async (req, res) => {
  try {
    const moods = await Mood.find({ userId: req.user.id })
      .sort({ date: -1 });

    res.json(moods);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching moods" });
  }
});

/* =========================
   GET LAST 7 MOODS (CHART)
========================= */
router.get("/moods/last7/:userId", authMiddleware, async (req, res) => {
  try {
    const { userId } = req.params;

    const moods = await Mood.find({ userId })
      .sort({ date: -1 })
      .limit(7);

    res.json(moods.reverse()); // oldest → newest
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

/* =========================
   MOOD CONSISTENCY (7 DAYS)
========================= */
router.get("/consistency", authMiddleware, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const past7Days = new Date(today);
    past7Days.setDate(today.getDate() - 6);

    const count = await Mood.countDocuments({
      userId: req.user.id,
      date: { $gte: past7Days },
    });

    const consistency = Math.round((count / 7) * 100);

    res.json({ consistency });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});



/* =========================
   AI MOOD INSIGHTS
========================= */
router.get("/insights/ai", authMiddleware, async (req, res) => {
  try {
    const moods = await Mood.find({ userId: req.user.id });

    if (moods.length < 5) {
      return res.json({
        insights: ["Not enough data to generate AI insights yet."]
      });
    }

    const dayStats = {};
    let totalScore = 0;

    moods.forEach((entry) => {
      const day = new Date(entry.date).toLocaleString("en-US", {
        weekday: "long",
      });

      if (!dayStats[day]) {
        dayStats[day] = { count: 0, score: 0 };
      }

      dayStats[day].count++;
      dayStats[day].score += entry.moodScore;
      totalScore += entry.moodScore;
    });

    // Lowest mood day
    let lowestDay = null;
    let lowestAvg = Infinity;

    for (let day in dayStats) {
      const avg = dayStats[day].score / dayStats[day].count;
      if (avg < lowestAvg) {
        lowestAvg = avg;
        lowestDay = day;
      }
    }

   const avgMood = (totalScore / moods.length).toFixed(1); // 1 to 5

const insights = [];

insights.push(`Your overall mood average is ${avgMood}/5.`);

if (lowestDay) {
  insights.push(`You usually feel low on ${lowestDay}s.`);
}

// Give specific self-care suggestions based on 1–5 scale
if (avgMood <= 2) {
  insights.push(
    "Your mood has been consistently low recently. Consider self-care activities like: " +
    "going for a short walk, listening to your favorite music, journaling, meditation, or talking to a friend."
  );
} else if (avgMood <= 3) {
  insights.push(
    "Your mood has been a bit low. Try: stretching, reading a good book, doing something creative, or enjoying a relaxing hobby."
  );
} else if (avgMood <= 4) {
  insights.push(
    "Your mood is okay. Keep up positive habits like: exercising, socializing, or engaging in a hobby you enjoy."
  );
} else {
  insights.push(
    "Your mood has been positive overall. Keep it up! Maintain habits like gratitude journaling, staying active, and connecting with loved ones."
  );
}


    res.json({ insights });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error generating AI insights" });
  }
});

/* =========================
   WEEKLY SUMMARY (REVISED)
========================= */
router.get("/weekly", authMiddleware, async (req, res) => {
  try {
    // Check karo ki user id mil rahi hai
    if (!req.user || !req.user.id) {
      return res.status(401).json({ message: "User not authenticated" });
    }

    const today = new Date();
    const past7Days = new Date();
    past7Days.setDate(today.getDate() - 6);
    past7Days.setHours(0, 0, 0, 0);

    // Database query
    const moods = await Mood.find({
      userId: req.user.id,
      date: { $gte: past7Days },
    }).sort({ date: 1 });

    const weeklyData = {};
    // Initialize last 7 days
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(today.getDate() - i);
      const dayLabel = d.toLocaleDateString("en-GB", { weekday: "short" });
      weeklyData[dayLabel] = { day: dayLabel, happy: 0, sad: 0 };
    }

    moods.forEach((m) => {
      const dayLabel = new Date(m.date).toLocaleDateString("en-GB", { weekday: "short" });
      if (weeklyData[dayLabel]) {
        // MoodScore logic
        if (m.moodScore >= 4) weeklyData[dayLabel].happy += 1; 
        if (m.moodScore <= 2) weeklyData[dayLabel].sad += 1;
      }
    });

    res.json(Object.values(weeklyData).reverse());
  } catch (error) {
    console.error("❌ Weekly Route Error:", error); // Terminal vich check karo ki eh error ki hai
    res.status(500).json({ success: false, message: error.message });
  }
});


/* =========================
   GET MOODS BY USER ID
   ⚠️ KEEP THIS LAST
========================= */
router.get("/:userId", authMiddleware, async (req, res) => {
  try {
    const moods = await Mood.find({ userId: req.params.userId })
      .sort({ date: -1 });

    res.json(moods);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});




module.exports = router;
