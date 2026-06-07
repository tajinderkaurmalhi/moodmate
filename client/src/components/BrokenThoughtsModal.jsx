import React, { useState, useEffect, useRef } from "react";
import { Play, Pause, X, Trophy } from "lucide-react";

const COLORS = [
  "rgba(96, 165, 250, 0.7)",  // Blue
  "rgba(52, 211, 153, 0.7)",  // Green
  "rgba(248, 113, 113, 0.7)", // Red
  "rgba(251, 191, 36, 0.7)",  // Yellow
  "rgba(167, 139, 250, 0.7)"  // Purple
];

export default function BrokenThoughtsModal({ onClose, updateMaxScore }) {
  const [bubbles, setBubbles] = useState([]);
  const [score, setScore] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  
  // 🎵 Sound Ref
  const audioRef = useRef(null);

  // Sound play karan layi function
  const playPop = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = 0; // Restart sound if already playing
      audioRef.current.play().catch(err => console.log("Audio play blocked:", err));
    }
  };

  // Generate bubbles
  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      const id = Date.now() + Math.random();
      const size = Math.floor(Math.random() * 40) + 50;
      const left = Math.random() * 85 + 5;
      const color = COLORS[Math.floor(Math.random() * COLORS.length)];
      setBubbles((prev) => [...prev, { id, size, left, bottom: -10, color }]);
    }, 900);
    return () => clearInterval(interval);
  }, [isPaused]);

  // Move bubbles
  useEffect(() => {
    if (isPaused) return;
    const moveInterval = setInterval(() => {
      setBubbles((prev) =>
        prev
          .map((b) => ({ ...b, bottom: b.bottom + 0.6 }))
          .filter((b) => b.bottom < 110)
      );
    }, 30);
    return () => clearInterval(moveInterval);
  }, [isPaused]);

  const popBubble = (id) => {
    playPop(); // 👈 Local file play hoyegi
    setBubbles((prev) => prev.filter((b) => b.id !== id));
    setScore((prev) => prev + 1);
  };

  return (
    <div className="fixed inset-0 bg-indigo-950/70 backdrop-blur-md flex items-center justify-center z-50 p-4">
      {/* Hidden Audio Element - Pointing to your local upload folder */}
      <audio ref={audioRef} src="/sounds/bubble-pop.mp3" preload="auto" />

      <div className="relative w-full max-w-2xl h-[85vh] bg-gradient-to-b from-blue-900 via-indigo-900 to-black rounded-[25px] shadow-2xl overflow-hidden border border-white/10 flex flex-col">
        
        {/* Header Section */}
        <div className="absolute top-0 left-0 right-0 z-10 p-6 flex justify-between items-center bg-gradient-to-b from-black/60 to-transparent">
          <div className="flex items-center gap-4 text-white">
            <div className="bg-white/10 backdrop-blur-xl px-5 py-2 rounded-2xl border border-white/20 flex items-center gap-3">
              <Trophy className="text-yellow-400" size={22} />
              <span className="font-black text-2xl tracking-tighter">{score}</span>
              
            </div>
            <p className="opacity-60 text-sm font-medium tracking-wide uppercase">Pop away your stress</p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => setIsPaused(!isPaused)}
              className="bg-white/10 hover:bg-white/20 text-white p-3 rounded-2xl transition-all border border-white/10"
            >
              {isPaused ? <Play size={20} fill="currentColor" /> : <Pause size={20} fill="currentColor" />}
            </button>
            <button onClick={() => onClose(score)} className="bg-red-500/20 text-white p-3 rounded-2xl">
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Game Area */}
        <div className="flex-1 relative overflow-hidden cursor-crosshair bg-[url('https://www.transparenttextures.com/patterns/dark-matter.png')]">
{bubbles.map((b) => (
            <button
              key={b.id}
              onMouseDown={() => popBubble(b.id)} // onMouseDown is faster than onClick
              className="absolute rounded-full transition-transform active:scale-150 duration-75 outline-none"
              style={{
                width: b.size + "px",
                height: b.size + "px",
                left: b.left + "%",
                bottom: b.bottom + "%",
                background: `radial-gradient(circle at 30% 30%, rgba(255,255,255,0.8), ${b.color})`,
                boxShadow: `0 0 25px ${b.color}, inset 0 0 15px rgba(255,255,255,0.4)`,
                border: "1px solid rgba(255,255,255,0.4)",
              }}
            >
               <div className="absolute top-[15%] left-[15%] w-[25%] h-[25%] bg-white/50 rounded-full blur-[1px]" />
            </button>
          ))}

          {isPaused && (
            <div className="absolute inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-20">
              <div className="text-center">
                <h2 className="text-white text-6xl font-black italic tracking-tighter mb-4">PAUSED</h2>
                <button 
                  onClick={() => setIsPaused(false)}
                  className="px-8 py-3 bg-white text-black font-bold rounded-full hover:scale-110 transition"
                >
                  RESUME
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}