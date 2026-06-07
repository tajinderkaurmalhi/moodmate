import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { X, Heart, PlusCircle, ArrowLeft } from "lucide-react"; // Icons for better UI

export default function AllGratitudesModal({ onClose }) {
  const [gratitudes, setGratitudes] = useState([]);
  const [newGratitude, setNewGratitude] = useState("");

  useEffect(() => {
    fetchGratitudes();
  }, []);

  const fetchGratitudes = async () => {
    const token = localStorage.getItem("token");
    const res = await fetch("http://localhost:5000/api/gratitude/all", {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    setGratitudes(data);
  };

  const addGratitude = async () => {
    if (!newGratitude.trim()) return;
    const token = localStorage.getItem("token");
    const res = await fetch("http://localhost:5000/api/gratitude", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ gratitude: newGratitude }),
    });

    if (res.ok) {
      setNewGratitude("");
      fetchGratitudes();
    }
  };

  const grouped = gratitudes.reduce((acc, g) => {
    const date = new Date(g.createdAt).toDateString();
    acc[date] = acc[date] || [];
    acc[date].push(g);
    return acc;
  }, {});

  const getDayLabel = (dateStr) => {
    const d = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    if (d.toDateString() === today.toDateString()) return "Today";
    if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
    return d.toLocaleDateString("en-IN", {
      weekday: "long",
      day: "numeric",
      month: "short",
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-md p-4">
      {/* Main Modal Card */}
      <div className="bg-[#fcfdfa] shadow-2xl rounded-[15px] w-full max-w-130 h-[90vh] flex flex-col overflow-hidden border border-white/20">
        
        {/* Header Section */}
        <div className="p-8 pb-4 bg-gradient-to-b from-green-50/50 to-transparent">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
                <Heart className="text-green-600 fill-green-600" size={28} /> Gratitude Journal
              </h2>
              <p className="text-gray-500 text-sm mt-1">Reflect on the good things today.</p>
            </div>
           
          </div>

          {/* Add Input Section */}
          <div className="flex gap-2 bg-white p-2 rounded-2xl border border-green-100 shadow-sm focus-within:ring-2 focus-within:ring-green-200 transition-all">
            <Input
              placeholder="What made you smile today?"
              className="border-none focus-visible:ring-0 text-lg placeholder:text-gray-300"
              value={newGratitude}
              onChange={(e) => setNewGratitude(e.target.value)}
            />
            <Button 
              onClick={addGratitude}
              className="bg-green-600 hover:bg-green-700 rounded-xl px-6 font-semibold"
            >
              <PlusCircle className="mr-2" size={17} /> Save
            </Button>
          </div>
        </div>

        {/* Scrollable List Content */}
        <div className="flex-1 overflow-y-auto px-8 py-4 space-y-6 scrollbar-hide">
          {Object.keys(grouped).length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full opacity-40">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-4">
                <Heart size={40} className="text-green-500" />
              </div>
              <p className="text-gray-500 font-medium">Your journal is waiting for its first entry...</p>
            </div>
          ) : (
            Object.entries(grouped).map(([date, items]) => (
              <div key={date}>
                <h3 className="text-xs font-bold uppercase tracking-widest text-green-700/60 mb-3 ml-1">
                  {getDayLabel(date)}
                </h3>
                <div className="space-y-3">
                  {items.map((g) => (
                    <div
                      key={g._id}
                      className="group bg-white p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:border-green-200 transition-all duration-300"
                    >
                      <div className="flex items-start gap-4">
                        <span className="text-xl mt-0.5">🌱</span>
                        <p className="text-gray-700 text-[17px] leading-relaxed font-medium">
                          {g.gratitude}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Fixed Footer Close Button */}
        <div className="p-6 bg-white border-t border-gray-100">
          <Button 
            onClick={onClose} 
            className="w-full h-10 bg-gray-900 hover:bg-black text-white rounded-xl font-bold flex items-center justify-center gap-2 shadow-xl shadow-gray-200"
          >
            <ArrowLeft size={20} /> Back to Dashboard
          </Button>
        </div>

      </div>
    </div>
  );
}