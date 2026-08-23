const mongoose = require("mongoose");

const HistorySessionSchema = new mongoose.Schema({
  patientId: { type: String, required: true },
  language: { type: String, default: "English" },
  chiefComplaint: { type: String },
  clinicalHistory: { type: Object, default: {} },
  askedQuestions: {
    type: [{ question: String, targetField: String, askedAt: Date }],
    default: [],
  },
  lastQuestion: { type: String, default: "" },
  status: {
    type: String,
    enum: ["in-progress", "completed"],
    default: "in-progress",
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("HistorySession", HistorySessionSchema);
