const express = require("express");
const router = express.Router();
const fetch = require("node-fetch"); // npm i node-fetch@2

router.get("/joke", async (req, res) => {
  try {
    const prompt = "Give a short funny joke in Hindi, Punjabi, and English mix";

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta2/models/text-bison-001:generate",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.GEMINI_API_KEY}`,
        },
        body: JSON.stringify({
          prompt: { text: prompt },
          temperature: 0.7,
          maxOutputTokens: 60,
        }),
      }
    );

    const data = await response.json();
    const joke = data?.candidates?.[0]?.output || "AI failed 😅";

    res.json({ joke });
  } catch (err) {
    console.error("AI joke error:", err);
    res.status(500).json({ joke: "Server error 🤯" });
  }
});

module.exports = router;
