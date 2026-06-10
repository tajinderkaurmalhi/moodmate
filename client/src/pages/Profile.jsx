import React, { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import axios from "axios";
import API from "../api";
const Profile = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");

useEffect(() => {
  const fetchProfile = async () => {
    try {
      const res = await axios.get(
        "https://moodmate-8duz.onrender.com/api/auth/profile", // ✅ FIXED
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setName(res.data.name);
      setEmail(res.data.email);
    } catch (error) {
      console.log("Error fetching profile:", error);
    } finally {
      setLoading(false);
    }
  };

  if (token) fetchProfile();
}, [token]);


  if (loading)
    return <div className="text-center mt-10">Loading...</div>;

  return (
    <div className="min-h-screen bg-[#eef2ff]">
      <Navbar />

      <div className="p-6 text-center">
        <h1 className="text-2xl font-bold text-indigo-600 mb-6 mt-10">
          Your Profile
        </h1>

        <Card className="p-6 max-w-md mx-auto space-y-6 pb-20 mt-15">
          {/* Avatar */}
          <div className="w-28 h-28 rounded-full bg-purple-200 flex items-center justify-center text-4xl mx-auto">
            😊
          </div>

          {/* Name */}
          <div>
            <label className="text-gray-700">Name</label>
            <Input
              value={name}
              readOnly
              className="mt-1 bg-gray-100 cursor-not-allowed"
            />
          </div>

          {/* Email */}
          <div>
            <label className="text-gray-700">Email</label>
            <Input
              value={email}
              readOnly
              className="mt-1 bg-gray-100 cursor-not-allowed"
            />
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Profile;
