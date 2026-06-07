const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema({
  title: String,
  energy: {
    type: String,
    enum: ["low", "medium", "high"]
  },
  duration: Number,
  date: Date
});

module.exports = mongoose.model("Task", taskSchema);
