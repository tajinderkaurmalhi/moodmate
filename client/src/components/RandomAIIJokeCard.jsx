import React, { useState } from "react";

const emojis = ["😂", "😎", "🤣", "😜", "🤭", "😅", "🥳", "😇"];

export default function RandomAIIJokeCard() {
  const [joke, setJoke] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedLang, setSelectedLang] = useState("Punjabi"); // Default lang

const fetchAIJoke = async () => {
  setLoading(true);
  try {
    const res = await fetch("http://localhost:5001/ai/joke", {
      method: "POST", // EH ZARURI HAI
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lang: selectedLang }), // Language bhej rahe haan
    });
      const data = await res.json();
      
      if (data.success) {
        const randomEmoji = emojis[Math.floor(Math.random() * emojis.length)];
        setJoke(`${randomEmoji} ${data.joke}`);
      } else {
        setJoke("The internet isn’t working!");
      }
    } catch (err) {
      setJoke("😜 Error: Stay calm, I’ll crack a joke later!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-72 bg-white rounded-2xl shadow-md p-6 flex flex-col justify-between text-center border border-gray-200 hover:shadow-lg transition">
      <div>
        <h4 className="font-semibold text-lg text-indigo-600 mb-2">✨ AI Laugh Break</h4>
        
        {/* Language Selector Buttons */}
       
<div className="flex justify-center gap-2 mb-4">
  {["English", "Hindi", "Punjabi"].map((lang) => (
    <button
      key={lang}
      onClick={() => setSelectedLang(lang)}
      className={`text-[11px] px-3 py-1 rounded-full border transition-all ${
        selectedLang === lang 
        ? "bg-indigo-600 text-white shadow-md" 
        : "bg-gray-50 text-gray-600 hover:bg-gray-100"
      }`}
    >
      {lang}
    </button>
  ))}
</div>

        {loading ? (
          <div className="flex flex-col items-center justify-center mt-2">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-indigo-600"></div>
          </div>
        ) : (
          <div className="overflow-y-auto max-h-24 custom-scrollbar">
            <p className="text-sm text-gray-700 italic leading-relaxed">
              {joke || `Click below for a ${selectedLang} joke! 🤖`}
            </p>
          </div>
        )}
      </div>

      <button
        onClick={fetchAIJoke}
        disabled={loading}
        className={`mt-4 ${loading ? 'bg-gray-400' : 'bg-indigo-600 hover:bg-indigo-700'} text-white text-sm font-medium py-2 rounded-lg transition shadow-md`}
      >
        {loading ? "Thinking..." : `Get ${selectedLang} Joke`}
      </button>
    </div>
  );
}