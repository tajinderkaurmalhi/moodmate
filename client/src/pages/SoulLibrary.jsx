import React, { useState } from 'react';
import axios from 'axios';
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Loader2, Sparkles, ArrowLeft, Leaf, BookOpen } from "lucide-react";
import API from "../api";
const SoulLibrary = ({ userMood = "Neutral" }) => {
  const [selectedLanguage, setSelectedLanguage] = useState(null);
  const [story, setStory] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [loading, setLoading] = useState(false);

  const generateStory = async (lang) => {
    setSelectedLanguage(lang);
    setLoading(true);
    setStory(""); setImageUrl("");
    try {
      const response = await axios.post('http://127.0.0.1:5001/generate-story', {
        mood: userMood, language: lang,
      });
      if (response.data.success) {
        setStory(response.data.story);
        setImageUrl(response.data.image_url);
      }
    } catch (error) {
      setStory("Connection Error. Please try again.");
    }
    setLoading(false);
  };

  return (
        <div className="min-h-screen bg-[#f8faff]">
     <Navbar />
    <div className="min-h-screen bg-[#F0F2F5] flex  justify-center p-4 md:p-6 font-sans">
          
      {!selectedLanguage ? (
        <div className="max-w-2xl w-full text-center space-y-8 animate-in fade-in zoom-in">
          <div className="space-y-2">
            <h1 className="text-5xl font-serif text-slate-900">Soul Library</h1>
            <p className="text-slate-500 italic">Select your language to begin</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {['English', 'Hindi', 'Punjabi'].map((l) => (
              <Button key={l} onClick={() => generateStory(l)} className="h-24 text-xl rounded-3xl bg-white text-slate-700 shadow-sm border-none hover:bg-indigo-600 hover:text-white transition-all duration-300">
                {l}
              </Button>
            ))}
          </div>
        </div>
      ) : (
        <div className="w-full max-w-6xl h-auto lg:h-[85vh] bg-white/80 backdrop-blur-lg rounded-[2.5rem] shadow-2xl border border-white overflow-hidden flex flex-col lg:flex-row animate-in slide-in-from-bottom-10">
          
          {/* Left Side: Image (Full height on desktop) */}
          <div className="w-full lg:w-[45%] h-64 lg:h-full relative">
            <img 
              src={imageUrl || "https://images.unsplash.com/photo-1501854140801-50d01698950b"} 
              alt="Story illustration" 
              className="w-full h-full object-cover"
            />
            <div className="absolute top-6 left-6">
              <Button variant="secondary" onClick={() => setSelectedLanguage(null)} className="rounded-full bg-white/20 backdrop-blur-md border-none text-white hover:bg-white/40">
                <ArrowLeft size={18} className="mr-2"/> Back
              </Button>
            </div>
          </div>

          {/* Right Side: Story (Scrollable if text is long) */}
          <div className="w-full lg:w-[55%] flex flex-col p-8 md:p-12 h-full overflow-hidden">
            <div className="flex justify-between items-center mb-6">
              <span className="flex items-center gap-2 text-indigo-600 font-bold text-xs uppercase tracking-widest bg-indigo-50 px-3 py-1 rounded-full">
                <Leaf size={12}/> {userMood}
              </span>
              <BookOpen size={20} className="text-slate-300"/>
            </div>

            {loading ? (
              <div className="flex-1 flex flex-col items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-indigo-400 mb-2" />
                <p className="text-slate-400 italic text-sm">Crafting your tale...</p>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto pr-4 custom-scrollbar">
                  <p className="text-lg md:text-xl text-slate-700 leading-relaxed font-serif first-letter:text-5xl first-letter:font-bold first-letter:text-indigo-600 first-letter:mr-3 first-letter:float-left pt-2">
                    {story}
                  </p>
                </div>
                
                <div className="mt-8 pt-6 border-t border-slate-100 flex justify-between items-center">
                  <p className="text-slate-400 text-xs italic tracking-wide">— Breathe and Reflect —</p>
                  <Button onClick={() => generateStory(selectedLanguage)} className="rounded-full bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg px-6 h-11">
                    <Sparkles size={16} className="mr-2"/> New Tale
                  </Button>
                </div>
              </>
            )}
          </div>

        </div>
      )}
    </div>
    </div>
  );
};

export default SoulLibrary;










