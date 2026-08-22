const aiProvider = require('../services/ai/AIProvider');
const HistorySession = require('../models/HistorySession');
const DocumentExtraction = require('../models/DocumentExtraction');
const Document = require('../models/Document');
const RedFlag = require('../models/RedFlag');
const ClinicalSummary = require('../models/ClinicalSummary');
const Patient = require('../models/Patient');
const redFlagEngine = require('../services/clinical/redFlagEngine');

exports.extractHistory = async (req, res, next) => {
  try {
    const { transcript, currentHistory } = req.body;
    if (typeof transcript !== 'string' || !transcript.trim()) {
      return res.status(400).json({ success: false, message: 'Transcript is required' });
    }
    const structuredData = await aiProvider.extractHistory(transcript, currentHistory);
    res.status(200).json({ success: true, data: structuredData });
  } catch (err) {
    next(err);
  }
};

exports.nextQuestion = async (req, res, next) => {
  try {
    const { currentHistory, language } = req.body;
    const nextQ = await aiProvider.generateNextQuestion(currentHistory, language);
    res.status(200).json({ success: true, data: nextQ });
  } catch (err) {
    next(err);
  }
};

exports.generateSummary = async (req, res, next) => {
  try {
    const { patientId, language } = req.body;
    
    // Gather all data
    const historySession = await HistorySession.findOne({ patientId }).sort({ createdAt: -1 });
    const patient = await Patient.findOne({ patientId });
    const docs = await Document.find({ patientId });
    const docIds = docs.map(d => d._id.toString());
    const extractions = await DocumentExtraction.find({ documentId: { $in: docIds } });
    
    const history = {
      ...(patient?.medicalHistory || {}),
      ...(historySession?.clinicalHistory || {})
    };
    
    // Evaluate Red Flags first
    const flags = redFlagEngine.evaluate(history, extractions);
    for (let flag of flags) {
      const rf = new RedFlag({ patientId, ...flag });
      await rf.save();
    }
    
    const summary = await aiProvider.generateSummary(history, extractions, flags, language);
    
    const clinicalSummary = new ClinicalSummary({
      patientId,
      summary
    });
    await clinicalSummary.save();

    res.status(201).json({ success: true, data: clinicalSummary });
  } catch (err) {
    next(err);
  }
};

exports.transcribeAudio = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No audio file uploaded' });
    }
    if (!req.file.mimetype.startsWith('audio/')) {
      return res.status(415).json({ success: false, message: 'Only audio files are supported' });
    }
    const transcript = await aiProvider.transcribeAudio(req.file.buffer, req.file.mimetype || 'audio/webm');
    res.status(200).json({ success: true, data: { transcript } });
  } catch (err) {
    next(err);
  }
};
