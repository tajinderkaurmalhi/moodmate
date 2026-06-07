require("dotenv").config({ override: true }); 
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const authRoutes = require("./routes/authRoutes");
const chatRoutes = require("./routes/chatRoutes");
const moodRoutes = require("./routes/moodRoutes");
const gratitudeRoutes = require("./routes/gratitude");

const lifeOpsRoutes = require("./routes/lifeOpsRoutes");
const app = express();

console.log("OpenAI Key:", process.env.OPENAI_API_KEY);



// Middlewares
app.use(cors({ origin: "http://localhost:5173", credentials: true }));
app.use(express.json());

// MongoDB connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.log("❌ Mongo Error", err));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/mood", moodRoutes);

app.use("/api/gratitude", gratitudeRoutes);

app.use("/api/lifeops", lifeOpsRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
