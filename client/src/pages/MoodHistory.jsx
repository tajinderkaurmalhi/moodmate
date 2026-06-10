import React, { useState, useEffect, useMemo } from "react";
import Navbar from "@/components/Navbar";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from "recharts";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import API from "../api";
const MoodHistory = () => {
  const [filter, setFilter] = useState("Day"); // Default "Day"
  const [rawMoods, setRawMoods] = useState([]);
  const token = localStorage.getItem("token");

  const fetchMoodData = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/mood/my-moods", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const moods = await res.json();
      setRawMoods(moods);
    } catch (err) {
      console.error("Error fetching mood history:", err);
    }
  };

  useEffect(() => { fetchMoodData(); }, []);

  // --- Logic to Process Data based on Filter ---
  const processedData = useMemo(() => {
    if (!rawMoods.length) return [];

    const data = [...rawMoods].sort((a, b) => new Date(a.date) - new Date(b.date));

    if (filter === "Day") {
      return data.map(m => ({
        label: new Date(m.date).toLocaleDateString("en-GB", { day: '2-digit', month: 'short' }),
        mood: m.moodScore,
        note: m.note
      }));
    }

    if (filter === "Week") {
      const weeks = {};
      data.forEach(m => {
        const date = new Date(m.date);
        const startOfWeek = new Date(date.setDate(date.getDate() - date.getDay())).toLocaleDateString();
        if (!weeks[startOfWeek]) weeks[startOfWeek] = { sum: 0, count: 0 };
        weeks[startOfWeek].sum += m.moodScore;
        weeks[startOfWeek].count += 1;
      });
      return Object.keys(weeks).map(w => ({
        label: `Week ${w.split('/')[0]}`,
        mood: parseFloat((weeks[w].sum / weeks[w].count).toFixed(1)),
        note: `Average of ${weeks[w].count} logs`
      }));
    }

    if (filter === "Month") {
      const months = {};
      data.forEach(m => {
        const monthName = new Date(m.date).toLocaleString('default', { month: 'long', year: '2-digit' });
        if (!months[monthName]) months[monthName] = { sum: 0, count: 0 };
        months[monthName].sum += m.moodScore;
        months[monthName].count += 1;
      });
      return Object.keys(months).map(m => ({
        label: m,
        mood: parseFloat((months[m].sum / months[m].count).toFixed(1)),
        note: `Monthly Average Score`
      }));
    }
    return [];
  }, [rawMoods, filter]);

  const getEmoji = (score) => {
    if (score >= 4.5) return "😍";
    if (score >= 3.5) return "😊";
    if (score >= 2.5) return "😐";
    if (score >= 1.5) return "😕";
    return "😔";
  };

  return (
    <div className="min-h-screen bg-[#f8faff]">
      <Navbar />

      <div className="max-w-6xl mx-auto p-6">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-800">Mood Analytics</h1>
            <p className="text-slate-500 text-sm">Track your emotional journey over time</p>
          </div>

          <div className="flex bg-white p-1 rounded-xl shadow-sm border border-slate-200">
            {["Day", "Week", "Month"].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${
                  filter === f ? "bg-indigo-600 text-white shadow-md" : "text-slate-500 hover:bg-slate-50"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </header>

        {/* Chart Section */}
        <Card className="p-6 mb-8 border-none shadow-xl bg-white rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-bold text-slate-700">Mood Trend - {filter}ly View</h2>
            <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
              <span className="w-2 h-2 bg-indigo-600 rounded-full animate-pulse"></span>
              Live Data
            </div>
          </div>
          
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={processedData}>
                <defs>
                  <linearGradient id="colorMood" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366F1" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#6366F1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                <YAxis domain={[0, 5]} hide />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                />
                <Area type="monotone" dataKey="mood" stroke="#6366F1" strokeWidth={4} fillOpacity={1} fill="url(#colorMood)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Logs Grid */}
        <h3 className="text-lg font-bold text-slate-700 mb-4">Detailed Logs</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {processedData.slice().reverse().map((m, idx) => (
            <Card key={idx} className="group p-5 bg-white border-none shadow-sm hover:shadow-md transition-all rounded-2xl border-b-4 border-b-transparent hover:border-b-indigo-500">
              <div className="flex justify-between items-start mb-3">
                <div className="p-3 bg-slate-50 rounded-2xl group-hover:scale-110 transition-transform">
                  <span className="text-3xl">{getEmoji(m.mood)}</span>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{m.label}</p>
                  <p className="text-lg font-bold text-indigo-600">{m.mood}<span className="text-xs text-slate-400">/5</span></p>
                </div>
              </div>
              <p className="text-slate-600 text-sm leading-relaxed line-clamp-3">
                {m.note || "No notes recorded for this period."}
              </p>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MoodHistory;