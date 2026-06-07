import { useState, useEffect } from "react";

export default function DeepBreathingModal({ onClose }) {
  const [started, setStarted] = useState(false);
  const [phase, setPhase] = useState("Ready 🌿");
  const [count, setCount] = useState(0);

  const speak = (text) => {
    if (!window.speechSynthesis) return;
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    utterance.voice = voices.find(v => v.name.toLowerCase().includes("female")) || voices[0];
    utterance.rate = 0.8;
    utterance.pitch = 1.1;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    if (!started) return;
    const timer = setInterval(() => setCount((c) => c + 1), 1000);
    return () => clearInterval(timer);
  }, [started]);

  useEffect(() => {
    if (!started) return;

    if (count === 0) {
      setPhase("Inhale 🌬️");
      speak("Inhale deeply");
    } else if (count === 4) {
      setPhase("Hold ✋");
      speak("Hold it");
    } else if (count === 11) {
      setPhase("Exhale 😮‍💨");
      speak("Exhale slowly");
    } else if (count === 19) {
      setPhase("Great job 🌱");
      speak("Awesome! You did a great job. Stay calm.");
      setStarted(false);
    }
  }, [count, started]);

  const handleStart = () => {
    setStarted(true);
    setCount(0);
  };

  // 🌸 Dynamic Animation Logic
  // Inhale: Expand (1.5x), Exhale: Shrink (0.8x)
  const pulseStyle = started ? {
    Inhale: "scale-[1.6] opacity-100 rotate-90",
    Hold: "scale-[1.6] opacity-80 rotate-0",
    Exhale: "scale-[0.7] opacity-40 -rotate-90",
  }[phase.split(" ")[0]] : "scale-100 opacity-60";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-indigo-900/40 backdrop-blur-xl" onClick={onClose} />

      <div className="relative bg-white/90 shadow-2xl rounded-[40px] p-12 w-[400px] text-center border border-white">
        <h2 className="text-2xl font-medium text-indigo-900 mb-2 uppercase tracking-widest">Mindful Breath</h2>
        
        {/* --- NEW ANIMATION SECTION --- */}
        <div className="relative flex justify-center items-center h-64 mb-8">
          {/* Outer Glow Ring */}
          <div className={`absolute w-44 h-44 rounded-[40%] bg-blue-100 blur-2xl transition-all duration-[4000ms] ${pulseStyle}`} />
          
          {/* Middle Wave */}
          <div className={`absolute w-36 h-36 rounded-[35%] bg-green-200/60 transition-all duration-[4000ms] delay-500 ${pulseStyle}`} />

          {/* Core Shape (Liquid Leaf Style) */}
          <div 
            className={`w-32 h-32 bg-gradient-to-tr from-green-400 to-blue-400 
            rounded-[30%_70%_70%_30%_/_30%_30%_70%_70%] shadow-lg 
            transition-all duration-[4000ms] ease-in-out transform ${pulseStyle}`} 
          />
          
          {/* Inner Text for Timing */}
          {started && (
             <span className="absolute text-white font-bold text-xl drop-shadow-md">
                {count < 4 ? 4 - count : count < 11 ? 11 - count : 19 - count}s
             </span>
          )}
        </div>

        <div className="text-4xl font-bold text-indigo-950 mb-2 min-h-[50px] transition-all">
          {phase}
        </div>

        <div className="flex justify-center gap-3 mb-8">
            <span className={`h-1.5 w-12 rounded-full ${phase.includes("Inhale") ? "bg-green-500 w-20" : "bg-gray-200"} transition-all duration-700`}></span>
            <span className={`h-1.5 w-12 rounded-full ${phase.includes("Hold") ? "bg-blue-400 w-20" : "bg-gray-200"} transition-all duration-700`}></span>
            <span className={`h-1.5 w-12 rounded-full ${phase.includes("Exhale") ? "bg-indigo-400 w-20" : "bg-gray-200"} transition-all duration-700`}></span>
        </div>

        {!started ? (
          <button
            onClick={handleStart}
            className="w-full py-2 rounded-xl bg-indigo-600 text-white text-l font-bold hover:bg-indigo-700 shadow-xl shadow-indigo-200 transition-all active:scale-95"
          >
            Start Practice 🌱
          </button>
        ) : (
          <p className="text-indigo-400 font-medium italic">Follow the rhythm...</p>
        )}

        <button onClick={onClose} className="mt-8 text-gray-400 hover:text-indigo-600 font-medium transition-colors">
          Exit Session
        </button>
      </div>
    </div>
  );
}