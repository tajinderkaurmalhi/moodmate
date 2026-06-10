import React, { useState, useRef, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Send, Smile, Paperclip, Trash2 } from "lucide-react";
import API from "../api";
export default function FullChatPage() {
  const navigate = useNavigate();
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [showEmoji, setShowEmoji] = useState(false); // Emoji state
  const chatEndRef = useRef(null);
  const emojiRef = useRef(null); // Ref to close emoji picker when clicking outside
  // Function to get initial or full name
const userName = localStorage.getItem("user_name") || "User"; 
const userInitial = userName.charAt(0).toUpperCase();
  
  // Helper to get today's date string (e.g., "24-01-2026")
  const getTodayStr = () => new Date().toLocaleDateString('en-GB');

  // Initial Welcome Message
  const getWelcomeMsg = () => [{ 
    text: "Hello! I’m your MoodMate. How are you feeling today?", 
    type: "ai", 
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
  }];

  // 1. Load chat with "New Day" and "Delete" logic
  const [messages, setMessages] = useState(() => {
    const savedChat = localStorage.getItem("moodmate_chat");
    const savedDate = localStorage.getItem("moodmate_last_date");
    const today = getTodayStr();

    // Je aaj nava din hai, taan purani chat uda deo
    if (savedDate !== today) {
      localStorage.removeItem("moodmate_chat");
      localStorage.setItem("moodmate_last_date", today);
      return getWelcomeMsg();
    }

    return savedChat ? JSON.parse(savedChat) : getWelcomeMsg();
  });


  useEffect(() => {
    const handleClickOutside = (event) => {
      if (emojiRef.current && !emojiRef.current.contains(event.target)) {
        setShowEmoji(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // 2. Save chat and scroll
  useEffect(() => {
    localStorage.setItem("moodmate_chat", JSON.stringify(messages));
    localStorage.setItem("moodmate_last_date", getTodayStr()); // Keep date updated
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const addEmoji = (emoji) => {
    setInput((prev) => prev + emoji);
    // setShowEmoji(false); // Optional: menu band karna hai ya nahi
  };

  const commonEmojis = [
  "😀", "😃", "😄", "😁", "😆", "😅", "🤣", "😂", "🙂", "🙃", "🫠", "😉", "😊", "😇", "🥰", "😍", "🤩", "😘", "😗", "☺️", "😚", "😙", "🥲", "😋", "😛", "😜", "🤪", "😝", "🤑", "🤗", "🤭", "🫢", "🫣", "🤫", "🤔", "🫡", "🤐", "🤨", "😐", "😑", "😶", "🫥", "😶‍🌫️", "😏", "😒", "🙄", "😬", "😮‍💨", "🤥", "😌", "😔", "😪", "🤤", "😴", "😷", "🤒", "🤕", "🤢", "🤮", "🤧", "🥵", "🥶", "🥴", "😵", "😵‍💫", "🤯", "🤠", "🥳", "🥸", "😎", "🤓", "🧐", "😕", "🫤", "😟", "🙁", "☹️", "😮", "😯", "😲", "😳", "🥺", "🥹", "😦", "😧", "😨", "😰", "😥", "😢", "😭", "😱", "😖", "😣", "😞", "😓", "😩", "😫", "🥱", "😤", "😡", "😠", "🤬", "😈", "👿", "💀", "☠️", "💩", "🤡", "👹", "👺", "👻", "👽", "👾", "🤖", "😺", "😸", "😹", "😻", "😼", "😽", "🙀", "😿", "😾", "🙈", "🙉", "🙊", "💋", "💌", "💘", "💝", "💖", "💗", "💓", "💞", "💕", "💟", "❣️", "💔", "❤️‍🔥", "❤️‍🩹", "❤️", "🧡", "💛", "💚", "💙", "💜", "🤎", "🖤", "🤍", "💯", "💢", "💥", "💫", "💦", "💨", "🕳️", "💣", "💬", "👁️‍🗨️", "🗨️", "🗯️", "💭", "💤"
];

  const getCurrentDateDay = () => {
    return new Date().toLocaleDateString('en-IN', { 
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' 
    });
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMessage = { text: input, type: "user", time: timestamp };
    
    setMessages((prev) => [...prev, userMessage]);
    const messageToSend = input;
    setInput("");
    setLoading(true);

    try {
      const response = await axios.post("http://localhost:5001/ai/chat", {
        message: messageToSend
      });

      const aiMessage = { 
        text: response.data.reply, 
        type: "ai", 
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
      };
      setMessages((prev) => [...prev, aiMessage]);
    } catch (err) {
      setMessages((prev) => [...prev, { text: "Unable to connect. 😅", type: "ai", time: "" }]);
    } finally {
      setLoading(false);
    }
  };

  // 3. Updated Delete Function - Permanent reset to Welcome
  const clearChat = () => {
    if (window.confirm("Do you want to delete all messages?")) {
      localStorage.removeItem("moodmate_chat"); // Memory saaf
      setMessages(getWelcomeMsg()); // State reset to Hello
    }
  };

  return (
    <div className="flex flex-col h-screen bg-[#f8f9ff] font-sans">
      {/* Header */}
      <div className="bg-white border-b border-indigo-100 p-4 flex items-center justify-between shadow-sm sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate("/dashboard")} className="p-2 hover:bg-indigo-50 rounded-full transition text-indigo-600 group">
            <ArrowLeft size={24} className="group-active:-translate-x-1 transition-transform" />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center text-white font-bold shadow-md">M</div>
            <div>
              <h2 className="font-bold text-gray-800 leading-tight text-lg">MoodMate AI</h2>
              <p className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">{getCurrentDateDay()}</p>
              <p className="text-[10px] text-green-500 font-bold uppercase tracking-wider">● Online</p>
            </div>
          </div>
        </div>
        <button onClick={clearChat} className="p-2.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"><Trash2 size={22} /></button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 md:px-20 lg:px-64 space-y-6">
        <div className="flex justify-center my-6">
          <span className="bg-white border border-indigo-100 text-indigo-500 text-[11px] px-4 py-1 rounded-full font-bold uppercase shadow-sm">Today</span>
        </div>

        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2`}>
            <div className={`flex flex-col max-w-[85%] ${msg.type === 'user' ? 'items-end' : 'items-start'}`}>
              <div className={`p-4 rounded-2xl shadow-sm text-sm ${msg.type === 'user' ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-white text-gray-700 rounded-tl-none border border-indigo-50'}`}>
                {msg.text}
              </div>
              <span className="text-[10px] mt-1.5 text-gray-400 px-1">{msg.time}</span>
            </div>
          </div>
        ))}
        {loading && <div className="text-indigo-400 text-xs animate-pulse ml-2">Thinking...</div>}
        <div ref={chatEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 bg-white border-t border-indigo-100">
        <div className="max-w-4xl mx-auto flex items-center gap-3">
         {/* Emoji Picker Left Side */}
<div className="relative" ref={emojiRef}>
  <button 
    onClick={() => setShowEmoji(!showEmoji)}
    className={`p-2.5 rounded-full transition-all ${showEmoji ? 'bg-indigo-100 text-indigo-600' : 'text-gray-400 hover:bg-gray-100'}`}
  >
    <Smile size={24} />
  </button>

  {showEmoji && (
    <div className="absolute bottom-16 left-0 bg-white border border-indigo-100 shadow-2xl rounded-2xl p-4 z-50 animate-in zoom-in-95 duration-200">
      {/* Scrollable Container with Grid */}
      <div className="grid grid-cols-6 gap-2 w-64 h-48 overflow-y-auto pr-2 custom-scrollbar">
        {commonEmojis.map((emoji, index) => (
          <button 
            key={index} 
            onClick={() => addEmoji(emoji)}
            className="hover:bg-indigo-50 p-1.5 rounded-lg transition-all text-2xl active:scale-125"
          >
            {emoji}
          </button>
        ))}
      </div>
    </div>
  )}
</div>
          <input 
            type="text" value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="How are you feeling today?"
            className="flex-1 bg-gray-50 border rounded-2xl py-3.5 px-6 outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
          />
          <button onClick={handleSend} disabled={!input.trim() || loading} className="bg-indigo-600 text-white p-3.5 rounded-2xl hover:bg-indigo-700 active:scale-90 shadow-lg shadow-indigo-100 transition-all">
            <Send size={22} fill={input.trim() ? "currentColor" : "none"} />
          </button>
        </div>
      </div>
    </div>
  );
}