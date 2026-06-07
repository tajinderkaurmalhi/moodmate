const Mood = require("../models/Mood");

// =========================
// GET AI MOOD INSIGHTS
// =========================
const getMoodInsights = async (req, res) => {
  try {
    const moods = await Mood.find({ userId: req.user.id });

    if (!moods || moods.length === 0) {
      return res.json({
        insights: ["No mood data available yet."]
      });
    }

    const dayCount = {};
    const activityImpact = {};

    moods.forEach(entry => {
      const day = new Date(entry.date).toLocaleString("en-US", { weekday: "long" });

      if (!dayCount[day]) dayCount[day] = { sad: 0, happy: 0 };
      
      // count moods
      if (entry.moodScore >= 4) {
        dayCount[day].happy++;
      } else {
        dayCount[day].sad++;
      }

      // track activities
      if (entry.activityUsed) {
        if (!activityImpact[entry.activityUsed]) activityImpact[entry.activityUsed] = 0;
        if (entry.moodScore >= 4) activityImpact[entry.activityUsed]++;
      }
    });

    // find the day with most sad moods
    const lowestDay = Object.keys(dayCount)
      .sort((a, b) => dayCount[b].sad - dayCount[a].sad)[0];

    // find activity that most improves mood
    const bestActivity = Object.keys(activityImpact)
      .sort((a, b) => activityImpact[b] - activityImpact[a])[0];

    const insights = [];

    if (lowestDay) {
      insights.push(`You usually feel low on ${lowestDay}s.`);
    }

    if (bestActivity) {
      insights.push(`Your mood improves after ${bestActivity} exercises.`);
    }

    if (insights.length === 0) {
      insights.push("Keep logging your moods to get insights!");
    }

    res.json({ insights });
  } catch (error) {
    console.error("Error in getMoodInsights:", error);
    res.status(500).json({ message: "Error generating AI insights" });
  }
};

module.exports = { getMoodInsights };
