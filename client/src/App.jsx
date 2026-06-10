import React, { useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import API from "../api";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import MoodHistory from "./pages/MoodHistory";
import Profile from "./pages/Profile";
import Account from "./pages/Account";
import SoulLibrary from "./pages/SoulLibrary";
import ChatWithMoodMate from "./pages/ChatWithMoodMate";
import { AudioProvider } from "@/context/AudioContext";
import ErrorBoundary from "@/components/ErrorBoundary";
function App() {
  const [currentMood, setCurrentMood] = useState("Neutral");
  return (
    <ErrorBoundary>
     <AudioProvider>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/history" element={<MoodHistory />} />
        <Route path="/chat" element={<ChatWithMoodMate />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/account" element={<Account />} />
<Route path="/library" element={<SoulLibrary userMood={currentMood} />} />
      </Routes>
    </BrowserRouter>
    </AudioProvider>
    </ErrorBoundary>
  );
}

export default App;
