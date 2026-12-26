/**
 * Clinical History Completeness Engine
 *
 * Tracks which clinical fields are populated in a history object
 * and calculates a weighted completeness score (0–100).
 *
 * This directly solves the SIH problem of incomplete history collection
 * by guiding the AI to ask about the most important missing fields first.
 */

const CLINICAL_FIELDS = [
  // ─── CRITICAL (must collect) ────────────────────────────────────────────
  { key: 'chiefComplaint',     weight: 15, label: 'Chief Complaint',              critical: true  },
  { key: 'duration',           weight: 10, label: 'Duration of symptoms',         critical: true  },
  { key: 'severity',           weight:  8, label: 'Severity (1–10)',              critical: true  },

  // ─── HIGH IMPORTANCE ────────────────────────────────────────────────────
  { key: 'onset',              weight:  7, label: 'Onset (sudden / gradual)',     critical: false },
  { key: 'location',           weight:  6, label: 'Location of symptom',          critical: false },
  { key: 'character',          weight:  6, label: 'Character (dull / sharp)',     critical: false },
  { key: 'associatedSymptoms', weight:  8, label: 'Associated symptoms',          critical: false },
  { key: 'aggravatingFactors', weight:  5, label: 'Aggravating factors',          critical: false },
  { key: 'relievingFactors',   weight:  5, label: 'Relieving factors',            critical: false },

  // ─── MEDIUM IMPORTANCE ──────────────────────────────────────────────────
  { key: 'pastMedicalHistory', weight:  8, label: 'Past medical history',         critical: false },
  { key: 'currentMedications', weight:  6, label: 'Current medications',          critical: false },
  { key: 'allergies',          weight:  5, label: 'Allergy history',              critical: false },
  { key: 'familyHistory',      weight:  5, label: 'Family history',              critical: false },

  // ─── LOWER IMPORTANCE ───────────────────────────────────────────────────
  { key: 'personalHistory',    weight:  3, label: 'Personal history (smoking etc)', critical: false },
  { key: 'reviewOfSystems',    weight:  3, label: 'Review of systems',            critical: false },
];

// Total weight must sum to 100
const TOTAL_WEIGHT = CLINICAL_FIELDS.reduce((sum, f) => sum + f.weight, 0);

/**
 * Check if a field value is meaningfully populated.
 */
const isFieldFilled = (value) => {
  if (value === null || value === undefined) return false;
  if (typeof value === 'string') return value.trim().length > 0;
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === 'object') {
    // For familyHistory-style objects: check if any boolean true or non-empty string
    return Object.values(value).some(
      (v) => v === true || (typeof v === 'string' && v.trim().length > 0)
    );
  }
  return Boolean(value);
};

/**
 * Resolve field value from history, handling aliases between
 * Patient.medicalHistory and HistorySession.clinicalHistory structures.
 */
const resolveField = (history, fieldKey) => {
  if (fieldKey === 'pastMedicalHistory') {
    return history.pastMedicalHistory || history.existingDiseases || history.previousSurgeries;
  }
  if (fieldKey === 'currentMedications') {
    return history.currentMedications || history.medications;
  }
  if (fieldKey === 'allergies') {
    // Could come from patient profile or session
    const fromSession = history.allergies;
    const fromProfile = history.medicalHistory?.allergies;
    return fromSession || fromProfile;
  }
  if (fieldKey === 'familyHistory') {
    // From patient model it's an object with booleans
    const fh = history.familyHistory || history.medicalHistory?.familyHistory;
    return fh;
  }
  return history[fieldKey];
};

/**
 * Calculate completeness for a merged clinical history object.
 *
 * @param {Object} history - Merged object of patient.medicalHistory + session.clinicalHistory
 * @returns {{
 *   score: number,           // 0–100 weighted completeness
 *   missingFields: string[], // field keys that are empty
 *   missingLabels: string[], // human-readable labels of missing fields
 *   filledFields:  string[], // field keys that are filled
 *   criticalMissing: string[] // missing CRITICAL field labels
 * }}
 */
const calculate = (history = {}) => {
  const filledFields = [];
  const missingFields = [];
  const missingLabels = [];
  const criticalMissing = [];
  let earnedWeight = 0;

  for (const field of CLINICAL_FIELDS) {
    const value = resolveField(history, field.key);
    if (isFieldFilled(value)) {
      filledFields.push(field.key);
      earnedWeight += field.weight;
    } else {
      missingFields.push(field.key);
      missingLabels.push(field.label);
      if (field.critical) criticalMissing.push(field.label);
    }
  }

  const score = Math.round((earnedWeight / TOTAL_WEIGHT) * 100);
  return { score, missingFields, missingLabels, filledFields, criticalMissing };
};

/**
 * Get top N missing field labels to prioritise in AI question generation.
 * Critical fields always surface first.
 */
const getPriorityMissing = (history = {}, topN = 3) => {
  const { missingLabels } = calculate(history);
  return missingLabels.slice(0, topN);
};

const getDiagnosticMissing = (history = {}, topN = 3) => {
  const { missingFields } = calculate(history);
  const complaint = String(history.chiefComplaint || '').toLowerCase();
  const priority = ['duration', 'severity', 'onset'];

  if (/(chest|heart|सीने|दिल)/i.test(complaint)) {
    priority.push('location', 'character', 'associatedSymptoms');
  } else if (/(cough|खांसी)/i.test(complaint)) {
    priority.push('character', 'associatedSymptoms', 'location');
  } else {
    priority.push('location', 'associatedSymptoms', 'character');
  }

  return priority.filter((field) => missingFields.includes(field)).slice(0, topN);
};

module.exports = { calculate, getPriorityMissing, getDiagnosticMissing, CLINICAL_FIELDS, TOTAL_WEIGHT };
