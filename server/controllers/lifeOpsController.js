const axios = require("axios");

// POST /api/lifeops/generate
const generateLifeOpsPlan = async (req, res) => {
  try {
    const { tasks, mood } = req.body;

    console.log("📩 Backend received:", { tasks, mood });

    // Python AI server nu request bhejo
    const response = await axios.post("http://127.0.0.1:5001/ai/schedule", {
      tasks,
      mood: mood || "neutral",
    });

    // Python ton "schedule" key aayegi
    if (response.data && response.data.success) {
      return res.status(200).json({
        success: true,
        plan: response.data.schedule, // Eh array hai
        quote: "Keep pushing, you're doing great!",
      });
    } else {
      throw new Error("Python server returned success: false");
    }

  } catch (error) {
    console.error("❌ LifeOps Controller Error:", error.message);
    
    // Detailed error logging
    if (error.response) {
        console.error("Data from Python:", error.response.data);
    }

    res.status(500).json({ 
      success: false, 
      message: "AI plan unavailable", 
      error: error.message 
    });
  }
};

module.exports = { generateLifeOpsPlan };