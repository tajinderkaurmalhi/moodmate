import { useState } from "react";

export default function GratitudeJournal({ onViewAll }) {
  const [text, setText] = useState("");
  const [msg, setMsg] = useState("");

  const saveGratitude = async () => {
    if (!text.trim()) {
      setMsg("Please write something ✍️");
      setTimeout(() => setMsg(""), 3000); // 3 sec baad msg hat jayega
      return;
    }

    const token = localStorage.getItem("token");

    try {
      const res = await fetch("http://localhost:5000/api/gratitude", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ gratitude: text }),
      });

      if (res.ok) {
        setText("");
        setMsg("Saved to your journal! 💚");
        // 3 second baad message apne aap chala jayega taaki UI saaf rahe
        setTimeout(() => setMsg(""), 3000);
      } else {
        setMsg("Error saving entry ❌");
      }
    } catch (err) {
      setMsg("Server connection error ❌");
    }
  };

  return (
<div className="bg-white/90 backdrop-blur-sm border border-indigo-200 p-6 rounded-[0.5rem] shadow-sm min-h-[255px] flex flex-col justify-between transition-all hover:shadow-md">
  <div className="flex justify-between items-center mb-4">
    <h4 className="font-bold text-gray-800 text-sm flex items-center gap-2">
      🌿 Gratitude Journal
    </h4>
    <button
      onClick={onViewAll}
      className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 transition"
    >
      View History
    </button>
  </div>

  <textarea
    className="w-full p-4 rounded-xl border border-gray-100 focus:border-indigo-100 focus:ring-2 focus:ring-indigo-100 text-sm bg-gray-10/10 placeholder:text-gray-450 shadow-inner resize-none flex-1"
    rows="4"
    placeholder="What made you smile today?"
    value={text}
    onChange={(e) => setText(e.target.value)}
  />

  <div className="mt-4 flex items-center justify-between">
    <button
      onClick={saveGratitude}
      className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-6 py-2.5 rounded-xl transition-all shadow-md active:scale-95"
    >
      Save Entry
    </button>

    {msg && (
      <span className="text-[11px] font-medium text-emerald-600 animate-pulse">
        {msg}
      </span>
    )}
  </div>
</div>
  );
}