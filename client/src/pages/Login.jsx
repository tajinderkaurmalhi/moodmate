import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Link, useNavigate } from "react-router-dom";
import API from "../api";
export default function Login() {
  const navigate = useNavigate();

  // States
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [message, setMessage] = useState("");
  const [view, setView] = useState("login"); // 'login', 'forgot', 'otp'

  // --- Login Logic ---
  const handleLogin = async () => {
    if (!email || !password) {
      setMessage("All fields required ❗");
      return;
    }
    try {
      const res = await fetch("https://moodmate-8duz.onrender.com/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        navigate("/dashboard");
      } else {
        setMessage(data.message || "Login failed");
      }
    } catch (error) {
      setMessage("❌ Server error");
    }
  };

  // --- Forgot Password (Send OTP) Logic ---
  const handleForgotPassword = async () => {
    if (!email) {
      setMessage("Please enter your registered email 📧");
      return;
    }
    try {
      const res = await fetch("https://moodmate-8duz.onrender.com/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();

      if (res.ok) {
        setMessage("OTP sent to your registered email ✅");
        setView("otp"); // OTP wala screen open ho jayega
      } else {
        setMessage(data.message || "Gmail not registered. Please use registered email.");
      }
    } catch (error) {
      setMessage("❌ Error sending OTP");
    }
  };

  // --- Verify OTP Logic ---
  const handleVerifyOtp = async () => {
    if (!otp) {
      setMessage("Please enter the OTP 🔢");
      return;
    }
    try {
      const res = await fetch("https://moodmate-8duz.onrender.com/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp }),
      });
      const data = await res.json();

      if (res.ok) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        navigate("/dashboard");
      } else {
        setMessage(data.message || "Invalid OTP ❌");
      }
    } catch (error) {
      setMessage("❌ OTP Verification failed");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
      <div className="absolute bottom-0 w-full h-72 bg-indigo-200 rounded-t-[100%]" />
      <div className="absolute bottom-16 w-full h-72 bg-indigo-300 rounded-t-[100%] opacity-80" />

      <Card className="relative z-10 w-[380px] rounded-2xl shadow-xl bg-white/90 backdrop-blur">
        <CardContent className="p-8 space-y-6">
          <h2 className="text-2xl font-semibold text-center text-indigo-700 flex items-center justify-center gap-2 mt-0.5">
            Welcome to
            <span
              style={{ fontFamily: "'Short Stack', cursive" }}
              className="text-[25px] font-bold cursor-pointer tracking-tight text-[#334155] mt-2"
            >
              'MoodMate
            </span>
          </h2>

          {message && <p className="text-center text-sm text-red-600 font-medium">{message}</p>}

          {/* --- Render logic based on view --- */}
          {view === "login" && (
            <>
              <Input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
              <Input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
              <div className="text-right">
                <button onClick={() => { setView("forgot"); setMessage(""); }} className="text-xs text-indigo-600 hover:underline">
                  Forgot Password?
                </button>
              </div>
              <Button className="w-full bg-indigo-500 hover:bg-indigo-600" onClick={handleLogin}>Login</Button>
            </>
          )}

          {view === "forgot" && (
            <>
              <p className="text-sm text-gray-600 text-center">Enter your registered email to receive OTP</p>
              <Input type="email" placeholder="Registered Email" value={email} onChange={(e) => setEmail(e.target.value)} />
              <Button className="w-full bg-indigo-500 hover:bg-indigo-600" onClick={handleForgotPassword}>Send OTP</Button>
              <button onClick={() => setView("login")} className="w-full text-sm text-gray-500 hover:underline">Back to Login</button>
            </>
          )}

          {view === "otp" && (
            <>
              <p className="text-sm text-gray-600 text-center">OTP sent to {email}</p>
              <Input type="text" placeholder="Enter 6-digit OTP" value={otp} onChange={(e) => setOtp(e.target.value)} />
              <Button className="w-full bg-green-500 hover:bg-green-600" onClick={handleVerifyOtp}>Verify & Login</Button>
              <button onClick={() => setView("forgot")} className="w-full text-sm text-gray-500 hover:underline">Resend OTP</button>
            </>
          )}

          <p className="text-sm text-center">
            Don't have an account?{" "}
            <Link to="/register" className="text-indigo-600 hover:underline">Register</Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}