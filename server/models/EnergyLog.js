const mongoose = require("mongoose");

const energyLogSchema = new mongoose.Schema({
  date: Date,
  energyLevel: Number,   // 1-5
  focusLevel: Number     // 1-5
});

module.exports = mongoose.model("EnergyLog", energyLogSchema);
