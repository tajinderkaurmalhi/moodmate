// server/utils/aiJoke.js
const fetch = require("node-fetch");

async function generateJokeAI() {
  const prompt = `
    Generate a funny short joke in Hindi, Punjabi, or English.
    Mix languages naturally. Keep it short and humorous.
  `;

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
console.log("Gemini raw response:", data);  // add this
return data.candidates?.[0]?.output || "Oops! AI failed 😅";

}

module.exports = { generateJokeAI };
