const HistorySession = require('../models/HistorySession');

exports.startHistory = async (req, res, next) => {
  try {
    const { patientId, language } = req.body;
    let session = await HistorySession.findOne({ patientId, status: 'in-progress' });
    if (!session) {
      session = new HistorySession({ patientId, language, clinicalHistory: {} });
      await session.save();
    }
    res.status(201).json({ success: true, data: session });
  } catch (err) {
    next(err);
  }
};

exports.updateHistory = async (req, res, next) => {
  try {
    const { sessionId, clinicalHistory, chiefComplaint } = req.body;
    const session = await HistorySession.findById(sessionId);
    if (!session) return res.status(404).json({ success: false, message: 'Session not found' });
    
    if (clinicalHistory) session.clinicalHistory = clinicalHistory;
    if (chiefComplaint) session.chiefComplaint = chiefComplaint;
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
    if (!session) return res.status(404).json({ success: false, message: 'Session not found' });
    res.status(200).json({ success: true, data: session });
  } catch (err) {
    next(err);
  }
};
