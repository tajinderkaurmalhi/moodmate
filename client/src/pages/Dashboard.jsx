import React, { useState, useEffect, useMemo, useRef } from "react"; // ✅ useRef add kitta
// Dashboard.jsx de top te ehnu replace karo:
import { 
  LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, BarChart, Bar, Cell,LabelList, Legend // <--- Legend add karo
} from "recharts";
import API from "../api";
import axios from "axios";

// ShadCN UI imports
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Navbar from "../components/Navbar";
import GratitudeJournal from "../components/GratitudeJournal";
import DeepBreathingModal from "../components/DeepBreathingModal";
import RandomAIIJokeCard from "../components/RandomAIIJokeCard";
import PopTheThoughtsModal from "@/components/BrokenThoughtsModal";
import { AudioProvider } from "@/context/AudioContext";
import SoundTherapyCard from "../components/SoundTherapyCard";
import AllGratitudesModal from "../components/AllGratitudesModal";
import MoodInsightCard from "../components/MoodInsightCard"; // path check kar lena

export default function Dashboard() {
  // --- States ---
  // Dashboard.jsx
const token = localStorage.getItem("token"); // Ensure this is inside useEffect or accessible
  const [lineData, setLineData] = useState([]);
  const [barData, setBarData] = useState([]);
  const [weeklyData, setWeeklyData] = useState([]); // ✅ Weekly bar chart layi state
  const [showBreathing, setShowBreathing] = useState(false);
  const [selectedMood, setSelectedMood] = useState(null);
  const [moodNote, setMoodNote] = useState("");
  const [isMoodSaved, setIsMoodSaved] = useState(false);

  const [currentMoodData, setCurrentMoodData] = useState(null);
  const [history, setHistory] = useState([]);
  const [showGratitudeModal, setShowGratitudeModal] = useState(false);
  const [showPuzzle, setShowPuzzle] = useState(false);
  const [showSoundTherapy, setShowSoundTherapy] = useState(false);
// Dashboard.jsx vich state nu injh initialize karo
const [aiSuggestion, setAiSuggestion] = useState(localStorage.getItem("daily_suggestion") || "");
  const [showLifeOps, setShowLifeOps] = useState(false);
  const [lifeOpsInput, setLifeOpsInput] = useState("");
const [lifeOpsPlan, setLifeOpsPlan] = useState(
  JSON.parse(localStorage.getItem("savedLifeOpsPlan")) || null
);
  const [lifeOpsLoading, setLifeOpsLoading] = useState(false);
  // Pehla States define karo
const [messages, setMessages] = useState([{ role: "ai", text: "Hello! I’m your MoodMate. How are you feeling today?" }]);
  const [chatInput, setChatInput] = useState("");
  const [isTyping, setIsTyping] = useState(false); 
  const messagesEndRef = useRef(null);
  const [showEmergencyMessage, setShowEmergencyMessage] = useState(false);
  const [aiInsights, setAiInsights] = useState([]);
  const [loadingInsights, setLoadingInsights] = useState(false);
  const [maxScore, setMaxScore] = useState(Number(localStorage.getItem("maxPopScore")) || 0);

  const storedUser = JSON.parse(localStorage.getItem("user") || "null");
  const userName = storedUser?.name || "User";

  // --- Memoized Data ---
  const memoLineData = useMemo(() => lineData, [lineData]);
const memoBarData = useMemo(() => weeklyData, [weeklyData]);

  // --- API / Helper Functions ---

const fetchMoodData = async () => {
  try {
    const token = localStorage.getItem("token");
    const res = await fetch("https://moodmate-8duz.onrender.com/api/mood/my-moods", {
      headers: { Authorization: `Bearer ${token}` },
    });

    // Check karo ki response sahi hai
    if (!res.ok) {
       console.error("Server Error in Moods Fetch");
       return;
    }

    const moods = await res.json();
    
    if (Array.isArray(moods) && moods.length > 0) {
      // 1. Line Chart Data
      const formattedLine = moods.map((item) => ({
        day: new Date(item.date).toLocaleDateString("en-GB"),
        mood: Number(item.moodScore) || 0, // Force Number
      })).reverse(); // Reverse for correct timeline
      
      setLineData(formattedLine);

      // 2. Weekly History Strip
      const emojiMap = { sad: "😔", low: "😕", okay: "🙂", happy: "😄", excited: "😍" };
      const historyStrip = moods.slice(0, 7).map(item => ({
        date: new Date(item.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
        emoji: emojiMap[item.mood?.toLowerCase()] || "🙂",
        score: item.moodScore
      }));
      setHistory(historyStrip);
    }
  } catch (err) { 
    console.log("Fetch error:", err); 
  }
};

 const fetchAIInsights = async () => {
  try {
    setLoadingInsights(true);
    
    // Mood history scores nikaalo lineData ton
    const moodScores = lineData.map(item => item.mood);

    if (moodScores.length === 0) {
      setAiInsights(["Log your mood for a few days to get AI insights!"]);
      return;
    }

    const res = await fetch("https://moodmate-8duz.onrender.com/api/ai/mood-insight", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ history: moodScores }),
    });

    const data = await res.json();
    if (data.success) {
      // Kyonki AI ik paragraph bhejda hai, appan usnu array vich convert kar sakde han
      // ya direct text dikha sakde han.
      setAiInsights([data.insight]); 
    }
  } catch (err) {
    console.error("AI Insight error:", err);
    setAiInsights(["Could not connect to AI therapist. 💡"]);
  } finally {
    setLoadingInsights(false);
  }
};

  const checkIfLoggedToday = async () => {
    try {
      const res = await fetch("https://moodmate-8duz.onrender.com/api/mood/my-moods", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      const moods = await res.json();
      if (Array.isArray(moods) && moods.length > 0) {
        const lastMood = moods[0];
        const today = new Date().toLocaleDateString();
        const lastMoodDate = new Date(lastMood.date).toLocaleDateString();
        if (today === lastMoodDate) {
          const emojiMap = { sad: "😔", low: "😕", okay: "🙂", happy: "😄", excited: "😍" };
          setCurrentMoodData({ mood: lastMood.mood, score: lastMood.moodScore, emoji: emojiMap[lastMood.mood] || "🙂" });
          setIsMoodSaved(true);
        }
      }
    } catch (err) { console.log("Check logged error:", err); }
  };

  useEffect(() => {
    checkIfLoggedToday();
    fetchAIInsights();
    fetchMoodData();
   
  }, []);

  // Dashboard.jsx vich weekly data fetch karan wala part eda hona chahide:
useEffect(() => {
  const fetchWeeklyData = async () => {
    const token = localStorage.getItem("token"); // 👈 Eh line add karo
    if (!token) return;

    try {
      const res = await fetch("https://moodmate-8duz.onrender.com/api/mood/weekly", {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (Array.isArray(data)) {
        setWeeklyData(data); // Dashboard state update
      }
    } catch (err) {
      console.error("Weekly graph error:", err);
    }
  };
  fetchWeeklyData();
}, []);

  useEffect(() => {
  messagesEndRef.current?.scrollIntoView({ 
    behavior: "smooth", 
    block: "nearest"
    });
}, [messages]);


useEffect(() => {
const fetchDailySuggestion = async () => {
  const currentMood = currentMoodData?.mood || "neutral";
  const currentUserName = storedUser?.name || "User";

  try {
    // 1. Port 5001 check karo (tuhade backend wala)
    // 2. Route /ai/suggestion check karo
    const response = await fetch("https://moodmate-8duz.onrender.com/ai/suggestion", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mood: currentMood,
        name: currentUserName
      })
    });

    const data = await response.json();

    if (data.success) {
      // Backend ton 'suggestion' key aa rahi hai
      setAiSuggestion(data.suggestion); 
      localStorage.setItem("daily_suggestion", data.suggestion);
    }
  } catch (err) {
    console.error("Connection Error:", err);
    setAiSuggestion("Keep smiling, you're doing great!");
  }
};

  if (storedUser) {
    fetchDailySuggestion();
  }
}, [currentMoodData, storedUser?.name]);
const saveMood = async () => {
  if (!selectedMood) return alert("Please select an emoji!");
  try {
    const res = await fetch("https://moodmate-8duz.onrender.com/api/mood/add", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${localStorage.getItem("token")}` },
      body: JSON.stringify({ mood: selectedMood.mood, moodScore: selectedMood.score, note: moodNote }),
    });
    
    const data = await res.json();
    if (res.ok && data.success) {
      // ... AI Suggestion logic ...

      setCurrentMoodData(selectedMood);
      setIsMoodSaved(true);
      
      // History nu turant update karo
      const newHistoryItem = {
        date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
        emoji: selectedMood.emoji,
        score: selectedMood.score
      };
      setHistory(prev => [newHistoryItem, ...prev].slice(0, 7));

      fetchMoodData(); // Refresh all charts
    }
  } catch (err) { console.error(err); }
};

  // --- MISSING FUNCTIONS FIXED HERE ---
  const handleEmergencyCalm = () => {
    setShowBreathing(true);
    setShowSoundTherapy(true);
    setShowEmergencyMessage(true);
  };

  const updateMaxScore = (score) => {
    if (score > maxScore) {
      setMaxScore(score);
      localStorage.setItem("maxPopScore", score);
    }
  };

  
  // Sirf pichle 7 din da data filter karan layi
const lastSevenDaysData = useMemo(() => {
  if (!lineData || lineData.length === 0) return [];
  // slice(-7) pichle 7 records chukkda hai
  return lineData.slice(-7); 
}, [lineData]);

const generateLifeOpsPlan = async () => {
  if (!lifeOpsInput.trim()) return alert("Describe your tasks!");

  try {
    setLifeOpsLoading(true);
    
    const res = await fetch("https://moodmate-8duz.onrender.com/api/lifeops/generate", {
      method: "POST",
      headers: { 
        "Content-Type": "application/json", 
        Authorization: `Bearer ${localStorage.getItem("token")}` 
      },
      body: JSON.stringify({ 
        tasks: lifeOpsInput, 
        mood: currentMoodData?.mood || "neutral" 
      }),
    });

    const data = await res.json();

    if (data.success) {
      // ✅ 1. Browser memory (LocalStorage) vich save karo
      localStorage.setItem("savedLifeOpsPlan", JSON.stringify(data));
      
      // ✅ 2. State update karo taaki screen te dikhe
      setLifeOpsPlan(data);
    } else {
      alert("AI was unable to generate a plan. Try again!");
    }

  } catch (err) { 
    console.error("LifeOps Error:", err);
    setLifeOpsPlan({ 
      quote: "Don't let a small glitch stop your hustle!", 
      plan: [{ time: "Now", task: "Stay positive and try again later." }] 
    }); 
  } finally { 
    setLifeOpsLoading(false); 
  }
};
// LifeOps Plan nu reset karan layi function
const handleResetLifeOps = () => {
  localStorage.removeItem("savedLifeOpsPlan");
  setLifeOpsPlan(null);
  setLifeOpsInput("");
};


const handleSendMessage = async () => {
  if (!chatInput.trim()) return;

  const newMsg = { role: "user", text: chatInput };
  setMessages((prev) => [...prev, newMsg]);
  setChatInput("");
  setIsTyping(true);

  try {
    const res = await fetch("https://moodmate-8duz.onrender.com/ai/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: chatInput }),
    });
    const data = await res.json();
    if (data.success) {
      setMessages((prev) => [...prev, { role: "ai", text: data.reply }]);
    }
  } catch (err) {
    console.error("Chat error:", err);
  } finally {
    setIsTyping(false);
  }
};


const weeklyAverageData = useMemo(() => {
  if (!lineData || lineData.length === 0) return [];

  const weeks = {};
  lineData.forEach(item => {
    // Date nu week number vich badlo (e.g., "Week 4, Jan")
    const date = new Date(item.day.split('/').reverse().join('-')); 
    const weekLabel = `Week ${Math.ceil(date.getDate() / 7)}, ${date.toLocaleString('default', { month: 'short' })}`;
    
    if (!weeks[weekLabel]) {
      weeks[weekLabel] = { sum: 0, count: 0 };
    }
    weeks[weekLabel].sum += item.mood;
    weeks[weekLabel].count += 1;
  });

  return Object.keys(weeks).map(label => ({
    week: label,
    avgMood: parseFloat((weeks[label].sum / weeks[label].count).toFixed(1))
  }));
}, [lineData]);

  return (
     <AudioProvider>
  <div className="h-screen bg-indigo-100 flex flex-col overflow-hidden"> 
  <Navbar />
  <div className="flex-1 overflow-y-auto p-6 flex flex-col md:flex-row gap-6">
        {/* ---------------- LEFT PANEL ---------------- */}
        <div className="w-full md:w-1/4">
<Card className="p-0 overflow-hidden relative border-none shadow-md transition-all duration-500 min-h-[160px] flex items-center bg-white w-full">
  {!isMoodSaved ? (
    <div className="p-4 flex flex-col w-full">
      <h2 className="font-semibold text-sm text-gray-700 mb-3">Log Your Mood</h2>
      <div className="flex justify-between mb-4">
        {[
          { emoji: "😔", mood: "sad", score: 1 },
          { emoji: "😕", mood: "low", score: 2 },
          { emoji: "🙂", mood: "okay", score: 3 },
          { emoji: "😄", mood: "happy", score: 4 },
          { emoji: "😍", mood: "excited", score: 5 },
        ].map((item) => (
          <button
            key={item.emoji}
            className={`text-2xl transition-transform hover:scale-110 ${
              selectedMood?.emoji === item.emoji ? "scale-110 border-b-2 border-indigo-500" : ""
            }`}
            onClick={() => setSelectedMood(item)}
          >
            {item.emoji}
          </button>
        ))}
      </div>
      <div className="flex gap-2">
        <Input
          placeholder="Notes..."
          value={moodNote}
          onChange={(e) => setMoodNote(e.target.value)}
          className="h-9 text-xs bg-gray-50 border-none"
        />
        <Button onClick={saveMood} className="h-9 bg-indigo-600 text-white text-xs px-4 rounded-lg">
          Save
        </Button>
      </div>
    </div>
  ) : (
    <div className={`relative w-full h-[160px] p-6 flex flex-col justify-center overflow-hidden transition-all duration-700 ${
      currentMoodData?.score <= 2 ? ' text-gray-700' : 'bg-[#dcfce7]' 
    }`}>
      
      {/* LEFT CONTENT */}
      <div className="z-10 flex flex-col  max-w-[55%]">
        <p className="text-gray-600 text-sm font-medium italic">Mood Today</p>
        <h3 className={`text-4xl font-black tracking-tight ${
          currentMoodData?.score <= 2 ? 'text-blue-600' : 'text-[#22c55e]'
        }`}>
          {currentMoodData?.mood}
        </h3>
        <div className="mt-1 bg-indigo-50/50 p-2 rounded-xl border border-indigo-100 mr-auto max-w-[180px] shadow-sm relative z-10">
  <p className="text-[11px] text-gray-700 font-medium leading-snug italic text-left">
    "{aiSuggestion || "Loading your daily vibe... ✨"}"
  </p>
</div>
      </div>

      {/* RIGHT SIDE: Large Emoji (Absolute Positioned like the image) */}
      <div className="absolute -right-0 top-18 -translate-y-1/2 text-[120px] leading-none opacity-90 drop-shadow-xl select-none translate-x-2 -rotate-[15deg] transition-transform duration-500">
        {currentMoodData?.emoji}
      </div>
      
    </div>
  )}
</Card>

{/* --- WEEKLY HISTORY STRIP --- */}
<div className="bg-white/50 backdrop-blur-sm rounded-2xl p-4 shadow-sm border border-white/20 mt-3">
  <h4 className="text-[13px] font-bold text-gray-700 mb-3 flex items-center gap-2">
    📅 Your Mood This Week
  </h4>
  <div className="flex gap-3 overflow-x-auto pb-2 custom-scrollbar">
    {history.length > 0 ? (
      history.map((item, idx) => (
        <div key={idx} className="flex-shrink-0 flex flex-col items-center space-y-1 min-w-[55px]">
          <span className="text-[10px] font-bold text-gray-400 uppercase">{item.date}</span>
          <div className={`w-12 h-16 rounded-full flex flex-col items-center justify-center shadow-sm border ${
            item.score <= 2 ? 'bg-red-50 border-red-100' : 
            item.score === 3 ? 'bg-yellow-50 border-yellow-100' : 
            'bg-emerald-50 border-emerald-100'
          }`}>
            <span className="text-xl">{item.emoji}</span>
            <div className={`w-1.5 h-1.5 rounded-full mt-2 ${
              item.score <= 2 ? 'bg-red-400' : 
              item.score === 3 ? 'bg-yellow-400' : 
              'bg-emerald-400'
            }`} />
          </div>
        </div>
      ))
    ) : (
      <p className="text-[10px] text-gray-400">No data available yet</p>
    )}
  </div>
</div>
      
          {/* 🧠 AI Mood Insight */}
<Card className="p-4 bg-white shadow-sm border-none  shadow-sm mt-3 transition-all hover:shadow-md">
 <MoodInsightCard userId={storedUser?._id || storedUser?.id} />
</Card>




          <div className="mt-3">
  <GratitudeJournal onViewAll={() => setShowGratitudeModal(true)} />

</div>


<Card className="p-6 bg-gradient-to-br from-indigo-500 to-purple-500 text-white rounded-xl shadow-md mt-3">
  <h3 className="text-lg font-semibold mb-2">
    ⚡ LifeOps AI – Smart Day Planner
  </h3>
  <p className="text-sm mb-4">
    Describe your day and I’ll plan it based on your energy.
  </p>

  <Button
    onClick={() => setShowLifeOps(true)}
    className="bg-white text-indigo-600 hover:bg-gray-100 font-semibold"
  >
    Generate My Smart Day
  </Button>
</Card>



           
        </div>

      {/* Center Panel */}
      <div className="flex-1 space-y-6">

        {/* Greeting */}
        <div className="bg-white shadow rounded p-4">
            <h2 className="font-semibold text-xl mb-2">
              Hello, {userName}!
            </h2>
            <p>How are you feeling today?</p>
          </div>

        {/* Mood Tracker Line Chart */}
 {/* --- Weekly Flow (Area Chart Version) --- */}
<div className="bg-white shadow-md rounded-2xl p-6 mt-2">
  <h3 className="font-bold text-gray-800 mb-2 text-l">Mood Tracker</h3>
  <div style={{ width: '100%', height: 200 }}>
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={lastSevenDaysData}>
        <defs>
          <linearGradient id="colorMood" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#10B981" stopOpacity={0.3}/>
            <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
        <XAxis 
          dataKey="day" 
          interval={0}
          tick={{ fontSize: 10, fontWeight: '700', fill: '#1F2937' }}
          dy={4} 
          angle={-1}   
  textAnchor="end"
        />
        <YAxis 
          domain={[0, 5]} 
          ticks={[1, 2, 3, 4, 5]} 
          tick={{ fontSize: 10, fontWeight: '700', fill: '#1F2937' }} 
        />
        <Tooltip />
        <Area 
          type="monotone" 
          dataKey="mood" 
          stroke="#10B981" 
          strokeWidth={4} 
          fill="url(#colorMood)" 
          dot={{ r: 6, fill: '#10B981', strokeWidth: 2, stroke: '#fff' }} 
        />
      </AreaChart>
    </ResponsiveContainer>
  </div>
</div>

        {/* Fun Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
 
<Card className="p-4 bg-white rounded-xl shadow-md text-center">
  <h3 className="text-lg font-semibold mb-1">🧩 Broken Thoughts</h3>
  <p className="text-sm text-gray-600 mb-4">
    Your thoughts feel scattered right now
  </p>
<p className="text-sm font-semibold mb-2.5">
  Max Bubbles Popped: {maxScore}
</p>
  <Button
    onClick={() => setShowPuzzle(true)}
    className="bg-indigo-500 hover:bg-indigo-600"
  >
    Play ▶
  </Button>
</Card>



  <Card className="p-4 text-center bg-blue-50">
          <h4 className="font-semibold mb-2">Sound Therapy 🎧</h4>
          <p className="text-sm text-gray-600 mb-2">Reduce stress & overthinking</p>
          <Button
            onClick={() => setShowSoundTherapy(true)}
            className="bg-blue-500 hover:bg-blue-600"
          >
            Start
          </Button>
        </Card>

 {showSoundTherapy && (
          <SoundTherapyCard onClose={() => setShowSoundTherapy(false)} />
        )}


</div>


        {/* Mood History */}
        <div className="bg-white shadow rounded p-4">
          <h3 className="font-semibold mb-2">Your Mood History</h3>
          <LineChart width={600} height={180} data={lineData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="day" />
            <YAxis domain={[0, 5]} />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="mood" stroke="#34D399" strokeWidth={2} />
          </LineChart>

<div className="bg-white shadow rounded p-4">
  <h3 className="font-semibold mb-2">Week History</h3>
  
  {/* Container nu flex dita taaki chart te legend side-by-side aun */}
  <div className="flex flex-row items-center justify-between">
    
    {/* Chart Section */}
    <div style={{ width: '86%', height: 150 }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={lastSevenDaysData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
          <XAxis 
            dataKey="day" 
            axisLine={false}
            tickLine={false}
            interval={0}
            tick={{ fontSize: 11, fontWeight: '600', fill: '#393E46' }}
            dy={10}
            
          />
          <YAxis 
            domain={[0, 5]} 
            ticks={[1, 2, 3, 4, 5]} 
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fontWeight: '600', fill: '#393E46' }} 
          />
          <Tooltip cursor={{ fill: '#F9FAFB' }} />
          <Bar dataKey="mood" radius={[4, 4, 0, 0]} barSize={25}>
            {lastSevenDaysData.map((entry, index) => {
              let barColor = "#10B981"; 
              if (entry.mood <= 2) barColor = "#F87171"; 
              else if (entry.mood === 3) barColor = "#FB923C"; 
              return <Cell key={`cell-${index}`} fill={barColor} />;
            })}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>

    {/* Right Side Legend Section */}
    <div className="flex flex-col gap-4 pl-4 border-l border-gray-100">
      <div className="flex items-center gap-2">
        <span className="w-3 h-3 rounded-sm bg-[#10B981]"></span>
        <span className="text-[10px] font-bold text-gray-500 uppercase">Happy</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="w-3 h-3 rounded-sm bg-[#FB923C]"></span>
        <span className="text-[10px] font-bold text-gray-500 uppercase">Anxious</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="w-3 h-3 rounded-sm bg-[#F87171]"></span>
        <span className="text-[10px] font-bold text-gray-500 uppercase">Sad</span>
      </div>
    </div>

  </div>
</div>
</div>
      </div>

{/* --- RIGHT PANEL: Chat, Breathing & Fun --- */}
<div className="flex-shrink-0 w-full md:w-1/4 flex flex-col h-[calc(100vh-110px)] gap-4">
  
  {/* 1. Chat Section */}
<div className="bg-white shadow-md rounded-2xl p-4 flex flex-col h-[500px] border border-indigo-50 relative overflow-hidden flex-shrink-0">
    {/* Header */}
<div className="flex-shrink-0 border-b pb-2 mb-4">
      <h3 className="font-bold text-indigo-600 text-sm ">
        Chat with MoodMate
      </h3>
    </div>
    
    {/* Messages Area */}
<div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-1 scroll-smooth custom-scrollbar">
      {messages.map((msg, i) => (
        <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
          <div className={`max-w-[88%] p-3 rounded-2xl text-[13px] leading-relaxed shadow-sm ${
            msg.role === 'user' 
            ? 'bg-indigo-600 text-white rounded-tr-none' 
            : 'bg-indigo-50 text-gray-700 rounded-tl-none border border-indigo-100'
          }`}>
            {msg.text}
          </div>
        </div>
      ))}
      {isTyping && (
        <div className="flex items-center gap-1 ml-2">
          <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce"></span>
          <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
          <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
        </div>
      )}
      <div ref={messagesEndRef} />
    </div>

    {/* Input Area */}
    <div className="mt-auto shrink-0 pt-2">
      <div className="flex items-center gap-2 bg-gray-50 rounded-full px-4 py-1.5 border border-gray-100 focus-within:border-indigo-300 focus-within:bg-white transition-all shadow-inner">
        <input 
          type="text" 
          value={chatInput}
          onChange={(e) => setChatInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
          placeholder="Type a message..."
          className="flex-1 bg-transparent border-none py-2 text-sm outline-none text-gray-700 placeholder:text-gray-400"
        />
        <button 
          onClick={handleSendMessage}
          disabled={!chatInput.trim()}
          className="bg-indigo-600 text-white p-2 rounded-full hover:bg-indigo-700 disabled:bg-gray-300 transition-transform active:scale-95"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
            <path d="M15.854.146a.5.5 0 0 1 .11.54l-5.819 14.547a.75.75 0 0 1-1.329.124l-3.178-4.995L.643 7.184a.75.75 0 0 1 .124-1.33L15.314.037a.5.5 0 0 1 .54.109z"/>
          </svg>
        </button>
      </div>
    </div>
  </div> {/* Chat box khatam */}



  {/* 2. Deep Breathing Card - Chat ton bahar */}
  <div className="bg-white/80 backdrop-blur rounded-2xl shadow-md p-10 flex flex-col justify-between text-center border border-gray-200 hover:shadow-lg transition">
    <div>
      <h4 className="font-semibold text-lg text-black mb-2">Deep Breathing</h4>
      <p className="text-sm text-gray-600">
        Take a peaceful pause and slow down your breath to reduce stress.
      </p>
    </div>
    <button
      onClick={() => setShowBreathing(true)}
      className="mt-4 bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium py-2 rounded-lg transition"
    >
      Start Session
    </button>
  </div>

  {/* 3. AI Joke Card */}
  <div className="flex-shrink-0">
  <RandomAIIJokeCard />
</div>
</div>

{/* ---------------- LifeOps Modal ---------------- */}
{showLifeOps && (
  <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
    <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md animate-in fade-in zoom-in duration-200">
      
      {/* Header with Close Icon */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-indigo-600 flex items-center gap-2">
          🧠 LifeOps AI
        </h2>
        <button 
          onClick={() => setShowLifeOps(false)} 
          className="text-gray-400 hover:text-gray-600 transition"
        >
          ✕
        </button>
      </div>

      <p className="text-gray-600 mb-4 text-sm">
        Your personalized smart schedule is saved until you reset it.
      </p>

      {/* Input Section - Only show if plan doesn't exist */}
      {!lifeOpsPlan?.plan && (
        <div className="space-y-4">
          <Input
            placeholder="e.g., morning shift, gym, study React"
            value={lifeOpsInput}
            onChange={(e) => setLifeOpsInput(e.target.value)}
            className="border-indigo-200 focus:border-indigo-500"
          />
          <Button
            onClick={generateLifeOpsPlan}
            className={`w-full h-12 text-lg font-semibold transition-all ${
              lifeOpsLoading ? "bg-gray-400" : "bg-indigo-600 hover:bg-indigo-700 shadow-lg"
            } text-white`}
            disabled={lifeOpsLoading || !lifeOpsInput.trim()}
          >
            {lifeOpsLoading ? "Generating..." : "Generate Smart Plan"}
          </Button>
        </div>
      )}

      {/* Display Plan Section */}
      {lifeOpsPlan && lifeOpsPlan.plan && (
        <div className="mt-2 space-y-4 max-h-[350px] overflow-y-auto pr-2">
          <div className="bg-indigo-50 p-3 rounded-lg border-l-4 border-indigo-500 mb-4">
             <p className="italic text-indigo-800 text-center text-sm font-medium">
               "{lifeOpsPlan.quote}"
             </p>
          </div>

          <div className="space-y-3">
            {lifeOpsPlan.plan.map((item, i) => (
              <div key={i} className="flex gap-4 items-start bg-slate-50 p-3 rounded-xl border border-slate-100">
                <span className="text-xs font-bold text-indigo-500 bg-white px-2 py-1 rounded shadow-sm whitespace-nowrap">
                  {item.time}
                </span>
                <span className="text-gray-700 text-sm">{item.task}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 🔘 Footer Buttons: Reset and Close */}
      <div className="mt-6 flex gap-3">
        <Button
          variant="outline"
          onClick={handleResetLifeOps}
          className="flex-1 border-red-200 text-red-500 hover:bg-red-50 hover:text-red-600"
        >
          Reset Plan
        </Button>
        
        <Button
          onClick={() => setShowLifeOps(false)}
          className="flex-1 bg-slate-800 hover:bg-slate-900 text-white"
        >
          Close
        </Button>
      </div>

    </div>
  </div>
)}






  {showBreathing && (
        <DeepBreathingModal onClose={() => setShowBreathing(false)} />
      )}

      
{showGratitudeModal && (
  <AllGratitudesModal
    onClose={() => setShowGratitudeModal(false)}
  />
)}





      </div>
    
   {showPuzzle && (
  <PopTheThoughtsModal
    onClose={(poppedCount) => {
      setShowPuzzle(false);
      updateMaxScore(poppedCount); // updates max score immediately
    }}
    updateMaxScore={updateMaxScore}
  />
)}

{/* 🌟 AI Calming Message Modal */}
{showEmergencyMessage && (
  <div className="fixed bottom-5 right-5 bg-white p-4 rounded-xl shadow-lg w-72 z-50 animate-fade-in">
    <p className="text-sm text-gray-800 font-semibold">
      🤖 AI: You are safe. Let’s breathe together.
    </p>
    <Button
      size="sm"
      className="mt-2 bg-indigo-500 hover:bg-indigo-600 text-white"
      onClick={() => setShowEmergencyMessage(false)}
    >
      Close
    </Button>
  </div>
)}


</div>
       
         </AudioProvider>
      
  );
}
