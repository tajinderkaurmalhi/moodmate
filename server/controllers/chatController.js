const Chat = require("../models/Message");
const model = require("../config/gemini");

exports.chatWithAI = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message?.trim()) return res.status(400).json({ error: "Message cannot be empty" });

    const prompt = `
You are MoodMate, a friendly and empathetic AI companion.
The user may feel stressed, sad, anxious, or lonely.
Respond politely, calmly, and supportively.
Suggest small healthy activities like breathing, gratitude, or relaxation.
Do NOT give medical advice.
User message: ${message}
`;

    const result = await model.generateContent(prompt);
    console.log("Gemini raw result:", result);

    const aiResponse =
      result?.response?.text?.() ||
      result?.candidates?.[0]?.content ||
      "Sorry, AI is not responding.";

    // Save to DB
    await Chat.create({ userId: req.user._id, role: "user", message });
    await Chat.create({ userId: req.user._id, role: "ai", message: aiResponse });

    res.json({ reply: aiResponse });

  } catch (err) {
    console.error("Chat error:", err);
    res.status(500).json({ error: "Gemini AI error. Please try again later." });
  }
};
