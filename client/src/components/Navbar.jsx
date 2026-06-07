import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
<link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@400;600&display=swap" rel="stylesheet"></link>
const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [time, setTime] = useState("");
  const [weatherIcon, setWeatherIcon] = useState("☀️"); // ✅ New state for icon

  const menuRef = useRef(null);
  const profileRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  /* ⏰ REAL TIME CLOCK & DYNAMIC ICON */
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const hours = now.getHours();

      // Time Set
      setTime(now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));

      // --- 🌙 DYNAMIC ICON LOGIC ---
      if (hours >= 5 && hours < 12) {
        setWeatherIcon("🌅"); // Morning: Sunrise
      } else if (hours >= 12 && hours < 17) {
        setWeatherIcon("☀️"); // Afternoon: Bright Sun
      } else if (hours >= 17 && hours < 20) {
        setWeatherIcon("🌥️"); // Evening: Sun with Clouds
      } else {
        setWeatherIcon("🌙"); // Night: Moon
      }
    };

    updateTime();
    const interval = setInterval(updateTime, 60000); // Minute baad check karega
    return () => clearInterval(interval);
  }, []);

  /* ❌ CLOSE DROPDOWNS ON OUTSIDE CLICK */
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  const isActive = (path) =>
    location.pathname === path ? "text-purple-600 font-semibold" : "text-gray-700";

  return (
    <div className="relative w-full h-16 bg-white rounded-xl shadow flex items-center justify-between px-6">
      {/* LEFT */}
      <div className="flex items-center gap-4">
        <button
          className="text-2xl hover:text-indigo-600 transition-colors"
          onClick={() => {
            setMenuOpen(!menuOpen);
            setProfileOpen(false);
          }}
        >
          ☰
        </button>

       <h1
  onClick={() => navigate("/dashboard")}
  style={{ fontFamily: "'Short Stack', cursive" }}
  className="text-[28px] font-bold pt-1 cursor-pointer flex items-center tracking-tight"
>
  <span className="text-[#334155] ">'MoodMate</span>
</h1>
      </div>

      {/* RIGHT */}
      <div className="flex items-center gap-4">
        {/* --- DYNAMIC TIME & ICON SECTION --- */}
        <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-full border border-gray-100 shadow-sm">
          <span className="text-lg animate-pulse-slow">{weatherIcon}</span>
          <span className="text-sm font-bold text-gray-600 tracking-tight">{time}</span>
        </div>

        <div
          onClick={() => {
            setProfileOpen(!profileOpen);
            setMenuOpen(false);
          }}
          className="w-9 h-9 rounded-full bg-purple-200 flex items-center justify-center cursor-pointer hover:bg-purple-300 transition-all border-2 border-white shadow-sm"
        >
          😊
        </div>
      </div>

      {/* ☰ MENU DROPDOWN */}
      {menuOpen && (
        <div
          ref={menuRef}
          className="absolute top-16 left-6 bg-white shadow-xl border border-gray-100 rounded-lg w-44 p-3 space-y-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200"
        >
          <p onClick={() => navigate("/dashboard")} className={`cursor-pointer px-2 py-1 rounded ${isActive("/dashboard")} hover:bg-purple-50`}>Dashboard</p>
          <p onClick={() => navigate("/history")} className={`cursor-pointer px-2 py-1 rounded ${isActive("/history")} hover:bg-purple-50`}>Mood History</p>
          <p onClick={() => navigate("/chat")} className={`cursor-pointer px-2 py-1 rounded ${isActive("/chat")} hover:bg-purple-50`}>Chat</p>
          <p 
      onClick={() => navigate("/library")} 
      className={`cursor-pointer px-2 py-1 rounded ${isActive("/library")} hover:bg-purple-50 flex items-center gap-2`}
    >
      Soul Library
    </p>
        </div>
      )}

      {/* PROFILE DROPDOWN */}
      {profileOpen && (
        <div
          ref={profileRef}
          className="absolute top-16 right-6 bg-white shadow-xl border border-gray-100 rounded-lg w-44 p-3 space-y-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200"
        >
          <p onClick={() => navigate("/profile")} className={`cursor-pointer px-2 py-1 rounded ${isActive("/profile")} hover:bg-purple-50`}>My Profile</p>
          <p onClick={handleLogout} className="cursor-pointer px-2 py-1 rounded text-red-500 hover:bg-red-50">Logout</p>
        </div>
      )}
    </div>
  );
};

export default Navbar;