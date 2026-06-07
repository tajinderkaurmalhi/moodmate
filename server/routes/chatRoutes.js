const express = require("express");
const axios = require("axios");
const router = express.Router();

router.post("/", async (req, res) => {
  const { message } = req.body;

  if (!message) return res.status(400).json({ reply: "Message is required" });

  try {
    const response = await axios.post(
      "https://api.generativeai.google/v1beta2/models/text-bison-001:generateMessage",
      {
        prompt: { text: message },
        temperature: 0.7,
        maxOutputTokens: 500
      },
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.GEMINI_API_KEY}`
        }
      }
    );

    // ✅ Debugging: log full response
    console.log("Gemini API Response:", response.data);

    // Extract AI reply safely
    const aiReply = response.data?.candidates?.[0]?.content?.[0]?.text
      || response.data?.output_text
      || "Sorry, AI ne kuch nai ditta 😅";

    res.json({ reply: aiReply });
  } catch (error) {
    console.error("Gemini API Error:", error.response?.data || error.message);
    res.status(500).json({ reply: "AI nu response den vich problem aa gayi 😅" });
  }
});

module.exports = router;
