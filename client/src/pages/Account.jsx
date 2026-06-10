import React, { useState } from "react";
import Navbar from "@/components/Navbar";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import axios from "axios";
import API from "../api";
const Account = () => {
  const [currentPass, setCurrentPass] = useState("");
  const [newPass, setNewPass] = useState("");

  const token = localStorage.getItem("token");

  /* ================= UPDATE PASSWORD ================= */
  const updatePassword = async () => {
    try {
      const res = await axios.put(
        "https://moodmate-8duz.onrender.com/api/account/change-password",
        { currentPass, newPass },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert(res.data.message);
      setCurrentPass("");
      setNewPass("");
    } catch (err) {
      alert(err.response?.data?.message || "Password update failed");
    }
  };

  /* ================= DELETE ACCOUNT ================= */
  const deleteAccount = async () => {
    if (!window.confirm("Are you sure? This cannot be undone!")) return;

    try {
      const res = await axios.delete(
        "https://moodmate-8duz.onrender.com/api/account/delete-account",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert(res.data.message);
      localStorage.clear();
      window.location.href = "/login";
    } catch (err) {
      alert("Account delete failed");
    }
  };

  return (
    <div className="min-h-screen bg-[#eef2ff]">
      <Navbar />

      <div className="p-6 text-center">
        <h1 className="text-2xl font-bold text-indigo-600 mb-6">
          Account Settings
        </h1>

        {/* Change Password */}
        <Card className="p-6 max-w-md mx-auto space-y-4">
          <h2 className="font-semibold text-lg">Change Password</h2>
          <Input
            type="password"
            placeholder="Current Password"
            value={currentPass}
            onChange={(e) => setCurrentPass(e.target.value)}
          />
          <Input
            type="password"
            placeholder="New Password"
            value={newPass}
            onChange={(e) => setNewPass(e.target.value)}
          />
          <Button onClick={updatePassword} className="w-full bg-indigo-600">
            Update Password
          </Button>
        </Card>

        {/* Danger Zone */}
        <Card className="p-6 max-w-md mx-auto mt-6 bg-red-100 space-y-4">
          <h2 className="font-semibold text-lg text-red-700">
            Danger Zone
          </h2>
          <Button onClick={deleteAccount} className="w-full bg-red-600">
            Delete Account
          </Button>
        </Card>
      </div>
    </div>
  );
};

export default Account;
