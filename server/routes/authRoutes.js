const express = require("express");
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER, // Tuhadi Gmail ID (.env vich rakho)
    pass: process.env.EMAIL_PASS, // Google App Password (.env vich rakho)
  },
});

const router = express.Router();

// ================= REGISTER =================
router.post("/register", async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password)
    return res.status(400).json({ message: "All fields required" });

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser)
      return res.status(400).json({ message: "Email already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
    });

    const token = jwt.sign({ id: newUser._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    res.status(201).json({
      message: "User registered",
      user: { id: newUser._id, name: newUser.name, email: newUser.email },
      token,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

// ================= LOGIN =================
router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ message: "All fields required" });

  try {
    const user = await User.findOne({ email });
    if (!user)
      return res.status(401).json({ message: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(401).json({ message: "Invalid credentials" });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    res.status(200).json({
      message: "Login successful",
      token,
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

// ================= AUTH MIDDLEWARE =================
const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "No token provided" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.id;
    next();
  } catch (error) {
    res.status(401).json({ message: "Invalid token" });
  }
};

// ================= PROFILE =================
router.get("/profile", authMiddleware, async (req, res) => {
  console.log("User ID:", req.userId); // 👈 add this

  const user = await User.findById(req.userId);
  console.log("User:", user); // 👈 add this

  res.json({
    name: user.name,
    email: user.email,
  });
});


/// ================= CHANGE PASSWORD =================
router.put("/change-password", authMiddleware, async (req, res) => {
  try {
    const { currentPass, newPass } = req.body;

    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    const isMatch = await bcrypt.compare(currentPass, user.password);
    if (!isMatch)
      return res.status(400).json({ message: "Current password wrong" });

    const hashed = await bcrypt.hash(newPass, 10);
    user.password = hashed;
    await user.save();

    res.json({ message: "Password updated successfully" });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

/* ================= DELETE ACCOUNT ================= */
router.delete("/delete-account", authMiddleware, async (req, res) => {
  try {
    await User.findByIdAndDelete(req.userId);
    res.json({ message: "Account deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// ================= FORGOT PASSWORD (OTP Send) =================
router.post("/forgot-password", async (req, res) => {
  const { email } = req.body;
  try {
    const user = await User.findOne({ email });
    
    // 1. Check karo user hai ya nahi
    if (!user) {
      return res.status(404).json({ message: "Gmail not registered! Please register first. ❌" });
    }

    // 2. OTP generate karo
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // 3. Database vich OTP save karo
    user.resetOtp = otp; 
    await user.save();

    // 4. Email setup
    const mailOptions = {
  from: `"MoodMate Team" <${process.env.EMAIL_USER}>`, // Ehde naal sender da naam show hovega
  to: email,
  subject: "Your MoodMate Verification Code",
  html: `
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
      <div style="background-color: #4f46e5; padding: 20px; text-align: center;">
        <h1 style="color: white; margin: 0; font-size: 24px;">MoodMate</h1>
      </div>
      <div style="padding: 30px; color: #334155;">
        <h2 style="font-size: 20px; font-weight: 600; color: #1e293b;">Login Verification</h2>
        <p style="font-size: 16px; line-height: 1.6;">Hello,</p>
        <p style="font-size: 16px; line-height: 1.6;">We received a request to access your MoodMate account. Please use the verification code below to complete your login:</p>
        
        <div style="text-align: center; margin: 30px 0;">
          <span style="font-size: 32px; font-weight: 700; letter-spacing: 8px; color: #4f46e5; background: #f1f5f9; padding: 12px 24px; border-radius: 8px; border: 1px dashed #cbd5e1;">
            ${otp}
          </span>
        </div>
        
        <p style="font-size: 14px; color: #64748b;">This code is valid for 10 minutes. If you didn't request this, you can safely ignore this email.</p>
        <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 25px 0;" />
        <p style="font-size: 12px; color: #94a3b8; text-align: center;">
          &copy; 2024 MoodMate Inc. | Your Mental Wellness Companion
        </p>
      </div>
    </div>
  `,
};

    // 5. Email bhejo
    await transporter.sendMail(mailOptions);
    
    res.status(200).json({ message: "OTP sent to your registered email! ✅" });

  } catch (error) {
    console.error("Mail Error:", error);
    res.status(500).json({ message: "Server error while sending email. Check .env settings." });
  }
});

// ================= VERIFY OTP & LOGIN =================
router.post("/verify-otp", async (req, res) => {
  const { email, otp } = req.body;
  try {
    const user = await User.findOne({ email, resetOtp: otp });

    if (!user) {
      return res.status(400).json({ message: "Invalid OTP! ❌" });
    }

    // OTP match ho gaya, hun token generate karo dashboard access layi
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    // Login success ton pehla OTP clear kar deo database ton
    user.resetOtp = undefined;
    await user.save();

    res.status(200).json({
      message: "Login successful via OTP",
      token,
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});


module.exports = router;
