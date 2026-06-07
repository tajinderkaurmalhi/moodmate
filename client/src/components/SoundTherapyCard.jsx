import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { useAudio } from "@/context/AudioContext";
// Fixed Imports: No double declarations
import { 
  Heart, HeartOff, Pause, Play, Square, Search, 
  Music, Wind, Coffee, Moon, X, Volume1, Volume2, VolumeX
} from "lucide-react";

const SOUND_DATA = [
  { id: 1, name: "Light Rain", category: "Nature", src: "/sounds/rain.mp3" },
  { id: 2, name: "Heavy Rain", category: "Nature", src: "/sounds/rain.mp3" },
  { id: 3, name: "Thunder Storm", category: "Nature", src: "/sounds/thunder.mp3" },
  { id: 4, name: "Ocean Waves", category: "Nature", src: "/sounds/ocean.mp3" },
  { id: 5, name: "River Flow", category: "Nature", src: "/sounds/lofi.mp3" },
  { id: 6, name: "Forest Birds", category: "Nature", src: "/sounds/lofi.mp3" },
  { id: 7, name: "Night Crickets", category: "Nature", src: "/sounds/lofi.mp3" },
  { id: 8, name: "Water Drips", category: "Nature", src: "/sounds/lofi.mp3" },
  { id: 9, name: "Mountain Wind", category: "Nature", src: "/sounds/lofi.mp3" },
  { id: 10, name: "Snow Storm", category: "Nature", src: "/sounds/lofi.mp3" },
  { id: 11, name: "Jungle Ambience", category: "Nature", src: "/sounds/lofi.mp3" },
  { id: 12, name: "Rain on Leaves", category: "Nature", src: "/sounds/lofi.mp3" },
  { id: 13, name: "Soft Lofi", category: "Focus", src: "/sounds/rain.mp3" },
  { id: 14, name: "Piano Calm", category: "Focus", src: "/sounds/lofi.mp3" },
  { id: 15, name: "White Noise", category: "Focus", src: "/sounds/lofi.mp3" },
  { id: 16, name: "Brown Noise", category: "Focus", src: "/sounds/rain.mp3" },
  { id: 17, name: "Pink Noise", category: "Focus", src: "/sounds/lofi.mp3" },
  { id: 18, name: "Study Ambience", category: "Focus", src: "/sounds/lofi.mp3" },
  { id: 19, name: "Keyboard Typing", category: "Focus", src: "/sounds/lofi.mp3" },
  { id: 20, name: "Cafe Ambience", category: "Focus", src: "/sounds/thunder.mp3" },
  { id: 21, name: "Library Silence", category: "Focus", src: "/sounds/lofi.mp3" },
  { id: 22, name: "Deep Focus Drone", category: "Focus", src: "/sounds/lofi.mp3" },
  { id: 23, name: "Minimal Synth Pad", category: "Focus", src: "/sounds/thunder.mp3" },
  { id: 24, name: "Wind Breeze", category: "Sleep", src: "/sounds/wind.mp3" },
  { id: 25, name: "Wind Chimes", category: "Sleep", src: "/sounds/lofi.mp3" },
  { id: 26, name: "Fireplace", category: "Sleep", src: "/sounds/lofi.mp3" },
  { id: 27, name: "Tibetan Bowls", category: "Sleep", src: "/sounds/thunder.mp3" },
  { id: 28, name: "Om Chant", category: "Sleep", src: "/sounds/lofi.mp3" },
  { id: 29, name: "Deep Drone", category: "Sleep", src: "/sounds/lofi.mp3" },
  { id: 30, name: "Night Ambience", category: "Sleep", src: "/sounds/lofi.mp3" },
  { id: 31, name: "Sleep Pad", category: "Sleep", src: "/sounds/ocean.mp3" },
  { id: 32, name: "Slow Breathing", category: "Sleep", src: "/sounds/lofi.mp3" },
  { id: 33, name: "Dreamy Atmosphere", category: "Sleep", src: "/sounds/lofi.mp3" },
  { id: 34, name: "Soft Humming", category: "Sleep", src: "/sounds/lofi.mp3" },
  { id: 35, name: "Cosmic Space Drone", category: "Sleep", src: "/sounds/lofi.mp3" },
];

const CATEGORIES = [
  { id: "All", icon: <Music size={16} /> },
  { id: "Nature", icon: <Wind size={16} /> },
  { id: "Focus", icon: <Coffee size={16} /> },
  { id: "Sleep", icon: <Moon size={16} /> },
];

export default function SoundTherapyCard({ onClose }) {
  const {
    playSound,
    pauseResume,
    stopSound,
    toggleFavorite,
    setVolume,
    volume,
    current,
    paused,
    favorites,
  } = useAudio();

  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  const filtered = SOUND_DATA.filter((s) => {
    const matchesSearch = s.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = activeCategory === "All" || s.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const sortedSounds = [
    ...filtered.filter((s) => favorites.includes(s.id)),
    ...filtered.filter((s) => !favorites.includes(s.id)),
  ];

  return (
    <>
      <div className="fixed inset-0 bg-indigo-950/40 backdrop-blur-lg z-40 animate-in fade-in duration-300" />

      <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
        <div className="bg-[#1a1c2e]/90 backdrop-blur-3xl border border-white/10 text-white rounded-[20px] shadow-2xl w-full max-w-xl h-[95vh] flex flex-col overflow-hidden relative animate-in zoom-in-95 duration-300">
          
          {/* Header Glow Area */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-24 bg-indigo-500/20 blur-[80px] pointer-events-none" />
          
          <div className="p-8 pb-4 flex justify-between items-center relative z-10">
            <div>
              <h2 className="text-3xl font-bold bg-gradient-to-r from-indigo-200 to-purple-200 bg-clip-text text-transparent">
                Sound Therapy
              </h2>
              <p className="text-indigo-300/60 text-sm tracking-wide uppercase font-medium mt-1">Peace at your fingertips</p>
            </div>
            {onClose && (
              <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors text-white/50 hover:text-white">
                <X size={24} />
              </button>
            )}
          </div>

          {/* Filters & Search */}
          <div className="px-8 space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" size={18} />
              <Input
                placeholder="Search your calm..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 bg-white/5 border-white/10 focus:ring-1 focus:ring-indigo-500/50 rounded-xl h-12 text-white"
              />
            </div>

            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`flex items-center gap-2 px-5 py-2 rounded-full text-sm font-medium transition-all ${
                    activeCategory === cat.id 
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30" 
                    : "bg-white/5 text-white/40 hover:bg-white/10"
                  }`}
                >
                  {cat.icon} {cat.id}
                </button>
              ))}
            </div>
          </div>

          {/* Scrollable Music Grid */}
          <div className="flex-1 overflow-y-auto px-8 py-4 space-y-6 custom-scrollbar">
            {sortedSounds.length === 0 ? (
               <div className="h-full flex flex-col items-center justify-center opacity-30">
                  <Music size={64} className="mb-4" />
                  <p>No harmony found</p>
               </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {sortedSounds.map((sound) => (
                  <div
                    key={sound.id}
                    className={`group relative rounded-2xl p-4 flex items-center justify-between transition-all duration-300 border ${
                      current?.id === sound.id 
                      ? "bg-indigo-600/40 border-indigo-400/50 shadow-lg" 
                      : "bg-white/5 border-white/5 hover:border-white/20 hover:bg-white/10"
                    }`}
                  >
                    <div className="flex flex-col flex-1 mr-3 cursor-pointer" onClick={() => playSound(sound)}>
                      <span className={`font-semibold text-[15px] ${current?.id === sound.id ? "text-white" : "text-white/80"}`}>
                        {sound.name}
                      </span>
                      <span className="text-[10px] text-white/30 uppercase tracking-widest">{sound.category}</span>
                    </div>

                    <button 
                      onClick={() => toggleFavorite(sound.id)}
                      className="p-2 rounded-lg hover:bg-black/20 transition-colors"
                    >
                      {favorites.includes(sound.id) ? (
                        <Heart className="w-5 h-5 text-pink-500 fill-pink-500" />
                      ) : (
                        <HeartOff className="w-5 h-5 text-white/20 group-hover:text-white/40" />
                      )}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Bottom Player Controller */}
          <div className="py-4 px-6 bg-[#0f111a]/90 border-t border-white/5 backdrop-blur-3xl">
            <div className="flex flex-col md:flex-row items-center gap-6">
              
              <div className="flex-1 min-w-[200px]">
                {current ? (
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-indigo-500/20 rounded-xl flex items-center justify-center text-indigo-400 animate-pulse border border-indigo-500/30">
                      <Music size={24} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-white leading-tight">{current.name}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="w-2 h-2 bg-green-500 rounded-full animate-ping" />
                        <p className="text-[10px] text-indigo-300/60 uppercase font-bold tracking-widest">Live Therapy</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-white/20 italic">Choose a sound to start healing...</p>
                )}
              </div>

              <div className="flex items-center gap-5">
                <Button 
                  onClick={pauseResume} 
                  disabled={!current}
                  className="w-12 h-12 rounded-full bg-white text-black hover:bg-indigo-50 shadow-[0_0_20px_rgba(255,255,255,0.2)] transition-transform active:scale-90 disabled:opacity-20"
                >
                  {paused ? <Play fill="black" size={28} /> : <Pause fill="black" size={28} />}
                </Button>
                <Button 
                  variant="ghost" 
                  onClick={() => stopSound()}
                  className="text-white/40 hover:text-red-400 hover:bg-red-400/10 p-2 rounded-full"
                >
                  <Square size={20} fill="currentColor" />
                </Button>
              </div>

             <div className="flex-1 w-full max-w-[240px] flex flex-col gap-2">
  {/* Label with Icon */}
  <div className="flex justify-between items-center px-1">
    <span className="text-[10px] uppercase tracking-widest text-white/40 font-bold flex items-center gap-2">
      <Music size={12} /> Volume Level
    </span>
    <span className="text-[10px] font-mono text-indigo-400">
      {Math.round(volume * 100)}%
    </span>
  </div>

  {/* Slider with Volume Icons */}
  <div className="flex items-center gap-3 bg-white/5 px-2 py-1 rounded-lg border border-white/5">
    {/* Low Volume Icon */}
    <button onClick={() => setVolume(0)} className="text-white/30 hover:text-white transition-colors">
      {volume === 0 ? <VolumeX size={16} /> : <Volume1 size={16} />}
    </button>

    <Slider
      value={[volume]}
      max={1}
      step={0.01}
      onValueChange={(v) => setVolume(v[0])}
      className="cursor-pointer flex-1"
    />

    {/* High Volume Icon */}
    <button onClick={() => setVolume(1)} className="text-white/30 hover:text-white transition-colors">
      <Volume2 size={16} />
    </button>
  </div>
</div>

            </div>
          </div>
        </div>
      </div>
    </>
  );
}