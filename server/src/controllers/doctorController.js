const Patient = require('../models/Patient');
const ClinicalSummary = require('../models/ClinicalSummary');
const HistorySession = require('../models/HistorySession');
const Document = require('../models/Document');
const DocumentExtraction = require('../models/DocumentExtraction');
const RedFlag = require('../models/RedFlag');
const DoctorReview = require('../models/DoctorReview');

// ─── AI Triage Engine ─────────────────────────────────────────────────────────
const CRITICAL_KEYWORDS = [
  'chest pain', 'chest tightness', 'breathless', 'difficulty breathing',
  'can\'t breathe', 'stroke', 'unconscious', 'loss of consciousness',
  'paralysis', 'severe bleeding', 'heart attack', 'cardiac arrest',
  'syncope', 'fainting', 'collapse', 'anaphylaxis', 'allergic reaction',
  'suicidal', 'overdose', 'poisoning', 'seizure', 'fits', 'convulsion'
];

const HIGH_KEYWORDS = [
  'high fever', 'very high temperature', 'vomiting blood', 'blood in stool',
  'severe headache', 'worst headache', 'sudden headache', 'sudden vision',
  'slurred speech', 'arm weakness', 'facial droop', 'back pain radiating',
  'crushing pain', 'pressure in chest', 'shortness of breath', 'rapid heartbeat',
  'severe abdominal pain', 'blood in urine', 'coughing blood'
];

const MEDIUM_KEYWORDS = [
  'fever', 'headache', 'vomiting', 'nausea', 'dizziness', 'weakness',
  'fatigue', 'persistent cough', 'chest discomfort', 'palpitations'
];

/**
 * AI Triage Scoring — 0 to 100
 * ≥ 70 → red_flag (critical / urgent)
 * 50–69 → red_flag (high concern)
 * < 50 → normal queue
 */
function computeTriageScore(patient, redFlagsArr, session, summary) {
  let score = 0;
  const reasons = [];

  // Red flags detected by existing rule engine
  if (redFlagsArr.length > 0) {
    score += 45;
    reasons.push(`${redFlagsArr.length} clinical red flag(s) detected`);
    if (redFlagsArr.some(rf => rf.severity === 'critical')) {
      score += 15;
      reasons.push('Critical severity flag present');
    }
  }

  // Chief complaint keyword analysis
  const complaint = (session?.chiefComplaint || '').toLowerCase();
  const clinicalNotes = JSON.stringify(summary?.summary || {}).toLowerCase();
  const combined = complaint + ' ' + clinicalNotes;

  if (CRITICAL_KEYWORDS.some(k => combined.includes(k))) {
    score += 35;
    const matched = CRITICAL_KEYWORDS.find(k => combined.includes(k));
    reasons.push(`Critical symptom: "${matched}"`);
  } else if (HIGH_KEYWORDS.some(k => combined.includes(k))) {
    score += 20;
    const matched = HIGH_KEYWORDS.find(k => combined.includes(k));
    reasons.push(`High-concern symptom: "${matched}"`);
  } else if (MEDIUM_KEYWORDS.some(k => combined.includes(k))) {
    score += 8;
    const matched = MEDIUM_KEYWORDS.find(k => combined.includes(k));
    reasons.push(`Symptom noted: "${matched}"`);
  }

  // Age-based vulnerability
  const age = patient.age || 0;
  if (age >= 80) {
    score += 12;
    reasons.push('Very elderly patient (age ≥ 80)');
  } else if (age >= 65) {
    score += 7;
    reasons.push('Elderly patient (age ≥ 65)');
  } else if (age <= 5) {
    score += 8;
    reasons.push('Paediatric patient (age ≤ 5)');
  }

  // Incomplete history → clinical uncertainty
  const completeness = summary?.completenessScore || 0;
  if (completeness < 30) {
    score += 8;
    reasons.push('Very incomplete clinical history (<30%)');
  } else if (completeness < 50) {
    score += 4;
    reasons.push('Incomplete clinical history (<50%)');
  }

  // Known high-risk comorbidities
  const history = JSON.stringify(patient.medicalHistory || {}).toLowerCase();
  if (history.includes('diabetes') || history.includes('hypertension') ||
      history.includes('heart') || history.includes('cancer')) {
    score += 5;
    reasons.push('High-risk comorbidity in medical history');
  }

  const triageScore = Math.min(score, 100);
  const queueType = triageScore >= 50 ? 'red_flag' : 'normal';

  return { triageScore, queueType, triageReasons: reasons };
}
// ──────────────────────────────────────────────────────────────────────────────

exports.getPatients = async (req, res, next) => {
  try {
    const patients = await Patient.find().sort({ createdAt: -1 });
    const result = [];

    for (let p of patients) {
      const redFlagsArr = await RedFlag.find({ patientId: p.patientId });
      const summary = await ClinicalSummary.findOne({ patientId: p.patientId }).sort({ createdAt: -1 });
      const session = await HistorySession.findOne({ patientId: p.patientId }).sort({ createdAt: -1 });
      const review = await DoctorReview.findOne({ patientId: p.patientId }).sort({ verifiedAt: -1 });

      // Consultation status
      let consultationStatus = 'pending';
      if (review) consultationStatus = 'completed';
      else if (!summary) consultationStatus = 'in_progress';

      // AI Triage
      const { triageScore, queueType, triageReasons } = computeTriageScore(p, redFlagsArr, session, summary);

      result.push({
        ...p._doc,
        chiefComplaint: session?.chiefComplaint || 'Unknown',
        completenessScore: summary?.completenessScore ?? null,
        hasRedFlags: redFlagsArr.length > 0,
        redFlagCount: redFlagsArr.length,
        triageScore,
        queueType,
        triageReasons,
        consultationStatus,
        reviewedAt: review?.verifiedAt || null,
        reviewedBy: review?.doctorName || null,
        sessionCreatedAt: session?.createdAt || p.createdAt
      });
    }

    // Sort: red_flag first by triageScore desc, then normal by arrival time
    result.sort((a, b) => {
      if (a.queueType === b.queueType) {
        if (a.queueType === 'red_flag') return b.triageScore - a.triageScore;
        return new Date(a.sessionCreatedAt) - new Date(b.sessionCreatedAt);
      }
      return a.queueType === 'red_flag' ? -1 : 1;
    });

    res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

exports.getDoctorProfile = async (req, res, next) => {
  try {
    const doctorEmail     = process.env.DOCTOR_EMAIL         || 'doctor@medikiosk.demo';
    const doctorName      = process.env.DOCTOR_NAME          || 'Dr. Demo';
    const specialty       = process.env.DOCTOR_SPECIALTY     || 'General Physician';
    const qualification   = process.env.DOCTOR_QUALIFICATION || 'MBBS, MD';
    const regNo           = process.env.DOCTOR_REG_NO        || '—';
    const experience      = process.env.DOCTOR_EXPERIENCE    || '—';


    // Live stats
    const allPatients = await Patient.find();
    const totalPatients = allPatients.length;

    let pendingNormal = 0, pendingRedFlag = 0, completedToday = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let p of allPatients) {
      const review = await DoctorReview.findOne({ patientId: p.patientId }).sort({ verifiedAt: -1 });
      const redFlagsArr = await RedFlag.find({ patientId: p.patientId });
      const session = await HistorySession.findOne({ patientId: p.patientId }).sort({ createdAt: -1 });
      const summary = await ClinicalSummary.findOne({ patientId: p.patientId }).sort({ createdAt: -1 });

      if (review) {
        if (new Date(review.verifiedAt) >= today) completedToday++;
      } else {
        const { queueType } = computeTriageScore(p, redFlagsArr, session, summary);
        if (queueType === 'red_flag') pendingRedFlag++;
        else pendingNormal++;
      }
    }

    res.status(200).json({
      success: true,
      data: {
        name: doctorName,
        email: doctorEmail,
        specialty,
        qualification,
        regNo,
        experience,
        stats: { totalPatients, pendingNormal, pendingRedFlag, completedToday }
      }
    });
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
      data: { patient, summary, history, documents, extractions, redFlags, review }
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
      status: 'verified',
      doctorName: process.env.DOCTOR_NAME || 'Dr. Demo'
    });
    await review.save();

    res.status(200).json({ success: true, data: review });
  } catch (err) {
    next(err);
  }
};
