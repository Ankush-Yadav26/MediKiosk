const Patient = require('../models/Patient');
const ClinicalSummary = require('../models/ClinicalSummary');
const HistorySession = require('../models/HistorySession');
const Document = require('../models/Document');
const DocumentExtraction = require('../models/DocumentExtraction');
const RedFlag = require('../models/RedFlag');
const DoctorReview = require('../models/DoctorReview');

exports.getPatients = async (req, res, next) => {
  try {
    const patients = await Patient.find().sort({ createdAt: -1 });
    // In a real scenario we'd aggregate status, red flags
    const result = [];
    for (let p of patients) {
      const redFlags = await RedFlag.find({ patientId: p.patientId });
      const summary = await ClinicalSummary.findOne({ patientId: p.patientId }).sort({ createdAt: -1 });
      const session = await HistorySession.findOne({ patientId: p.patientId }).sort({ createdAt: -1 });
      
      let status = 'Ready';
      if (!summary) status = 'In Progress';
      if (redFlags.length > 0) status = '🚨 Priority';
      
      result.push({
        ...p._doc,
        chiefComplaint: session ? session.chiefComplaint : 'Unknown',
        status,
        hasRedFlags: redFlags.length > 0
      });
    }
    
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

exports.getPatientDetails = async (req, res, next) => {
  try {
    const { patientId } = req.params;
    const patient = await Patient.findOne({ patientId });
    const summary = await ClinicalSummary.findOne({ patientId }).sort({ createdAt: -1 });
    const history = await HistorySession.findOne({ patientId }).sort({ createdAt: -1 });
    const documents = await Document.find({ patientId });
    const docIds = documents.map(d => d._id.toString());
    const extractions = await DocumentExtraction.find({ documentId: { $in: docIds } });
    const redFlags = await RedFlag.find({ patientId });
    const review = await DoctorReview.findOne({ patientId }).sort({ verifiedAt: -1 });

    res.status(200).json({
      success: true,
      data: {
        patient,
        summary,
        history,
        documents,
        extractions,
        redFlags,
        review
      }
    });
  } catch (err) {
    next(err);
  }
};

exports.updateSummary = async (req, res, next) => {
  try {
    const summary = await ClinicalSummary.findById(req.params.summaryId);
    if (!summary) return res.status(404).json({ success: false, message: 'Summary not found' });
    
    summary.summary = req.body.summary;
    summary.updatedAt = Date.now();
    await summary.save();
    
    res.status(200).json({ success: true, data: summary });
  } catch (err) {
    next(err);
  }
};

exports.confirmSummary = async (req, res, next) => {
  try {
    const summary = await ClinicalSummary.findById(req.params.summaryId);
    if (!summary) return res.status(404).json({ success: false, message: 'Summary not found' });
    
    summary.status = 'verified';
    await summary.save();

    const review = new DoctorReview({
      patientId: summary.patientId,
      summaryId: summary._id,
      editedSummary: summary.summary,
      status: 'verified'
    });
    await review.save();

    res.status(200).json({ success: true, data: review });
  } catch (err) {
    next(err);
  }
};
