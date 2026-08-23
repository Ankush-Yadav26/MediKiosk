const HistorySession = require("../models/HistorySession");

exports.startHistory = async (req, res, next) => {
  try {
    const { patientId, language } = req.body;
    // Mark any existing incomplete sessions as archived/replaced
    await HistorySession.updateMany(
      { patientId, status: "in-progress" },
      { $set: { status: "completed" } },
    );

    // Create a fresh clean session for the current consultation
    const session = new HistorySession({
      patientId,
      language: language || "English",
      clinicalHistory: {},
      askedQuestions: [],
      lastQuestion: "",
      status: "in-progress",
    });
    await session.save();

    res.status(201).json({ success: true, data: session });
  } catch (err) {
    next(err);
  }
};

exports.updateHistory = async (req, res, next) => {
  try {
    const {
      sessionId,
      clinicalHistory,
      chiefComplaint,
      askedQuestions,
      lastQuestion,
    } = req.body;
    const session = await HistorySession.findById(sessionId);
    if (!session)
      return res
        .status(404)
        .json({ success: false, message: "Session not found" });

    if (clinicalHistory) session.clinicalHistory = clinicalHistory;
    if (chiefComplaint) session.chiefComplaint = chiefComplaint;
    if (Array.isArray(askedQuestions)) session.askedQuestions = askedQuestions;
    if (typeof lastQuestion === "string") session.lastQuestion = lastQuestion;
    session.updatedAt = Date.now();
    await session.save();

    res.status(200).json({ success: true, data: session });
  } catch (err) {
    next(err);
  }
};

exports.getHistory = async (req, res, next) => {
  try {
    const session = await HistorySession.findById(req.params.sessionId);
    if (!session)
      return res
        .status(404)
        .json({ success: false, message: "Session not found" });
    res.status(200).json({ success: true, data: session });
  } catch (err) {
    next(err);
  }
};
