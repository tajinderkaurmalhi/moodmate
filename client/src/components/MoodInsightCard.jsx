import React, { useEffect, useState } from "react";
import axios from "axios";
import { Card } from "@/components/ui/card";

export default function MoodInsightCard({ userId }) {
  const [aiInsight, setAiInsight] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMoodDataAndInsight = async () => {
      const token = localStorage.getItem("token");
      if (!userId || !token) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);

        // 1. Fetch Mood History from Node.js (Port 5000)
        const res = await axios.get("http://localhost:5000/api/mood/my-moods", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.data && res.data.length > 0) {
          const last7Entries = res.data.slice(0, 7);

          // Data prepare for Groq AI
          const historyForAI = last7Entries.map(m => ({
            day: new Date(m.date).toLocaleDateString('en-US', { weekday: 'long' }),
            score: m.moodScore
          }));

          // DEBUG: Log the data being sent (moved inside the if block where historyForAI is defined)
          console.log("Sending history:", historyForAI);

          // 2. Call Python AI Backend (Port 5000)
          const aiRes = await axios.post("http://localhost:5000/api/ai/mood-insight", {
            history: historyForAI, 
          });

          if (aiRes.data.success) {
            setAiInsight(aiRes.data.insight);
          }
        } else {
          setAiInsight("Log more moods to see patterns.");
        }
      } catch (err) {
        console.error("Connection Error:", err);
        setAiInsight("AI server unreachable. Please start Python app on port 5000.");
      } finally {
        setLoading(false);
      }
    };

    fetchMoodDataAndInsight();
  }, [userId]);

  if (loading) {
    return (
      <Card className="p-4 bg-white shadow-sm h-[180px] flex flex-col justify-center items-center border-none animate-pulse">
        <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mb-2"></div>
        <p className="text-[10px] text-gray-400">Analyzing patterns...</p>
      </Card>
    );
  }

  return (
    <Card className="bg-white rounded-xl p-4 shadow-sm border border-indigo-50 flex flex-col h-[180px] w-full overflow-hidden">
      <div className="flex justify-between items-center mb-2 h-6">
        <h3 className="font-bold text-gray-800 text-[12px] flex items-center gap-2">
          <span className="p-1 bg-indigo-100 rounded text-indigo-600 text-[10px]">🧠</span>
          AI Analysis
        </h3>
        <span className="text-[8px] bg-green-50 text-green-600 px-1.5 py-0.5 rounded font-black uppercase">Live</span>
      </div>

      <div className="flex-1 overflow-hidden relative">
        <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100 h-full overflow-y-auto scrollbar-hide">
          <p className="text-[12px] font-medium text-gray-800 leading-snug italic">
            "{aiInsight}"
          </p>
        </div>
      </div>
    </Card>
  );
}