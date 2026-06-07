import { createContext, useContext, useRef, useState } from "react";

const AudioContextApp = createContext();

export const useAudio = () => useContext(AudioContextApp);

export const AudioProvider = ({ children }) => {
  const audioRef = useRef(new Audio());
  const timerRef = useRef(null);

  const [current, setCurrent] = useState(null);
  const [paused, setPaused] = useState(false);
  const [volume, setVolume] = useState(0.4);
  const [favorites, setFavorites] = useState(
    JSON.parse(localStorage.getItem("favSounds")) || []
  );

  // Init audio
  audioRef.current.loop = true;
  audioRef.current.volume = volume;

  const playSound = (sound) => {
    if (!audioRef.current) return;

    audioRef.current.pause();
    audioRef.current.src = sound.src;
    audioRef.current.load();
    audioRef.current.play();

    setCurrent(sound);
    setPaused(false);

    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => stopSound(), 600000); // 10 min auto-stop
  };
  

  const pauseResume = () => {
    if (!audioRef.current || !current) return;

    if (paused) {
      audioRef.current.play();
      setPaused(false);
    } else {
      audioRef.current.pause();
      setPaused(true);
    }
  };

  const stopSound = () => {
    if (!audioRef.current) return;

    audioRef.current.pause();
    audioRef.current.currentTime = 0;
    audioRef.current.src = "";

    clearTimeout(timerRef.current);
    setCurrent(null);
    setPaused(false);
  };

  const toggleFavorite = (id) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]
    );
  };

  // Sync favorites to localStorage
  const saveFavorites = () =>
    localStorage.setItem("favSounds", JSON.stringify(favorites));

  return (
    <AudioContextApp.Provider
      value={{
        playSound,
        pauseResume,
        stopSound,
        toggleFavorite,
        setVolume,
        volume,
        current,
        paused,
        favorites,
        saveFavorites,
      }}
    >
      {children}
    </AudioContextApp.Provider>
  );
};
