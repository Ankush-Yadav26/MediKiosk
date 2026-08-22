const mongoose = require('mongoose');

const PatientSchema = new mongoose.Schema({
  patientId: { type: String, required: true, unique: true },
  name: { type: String, default: 'Demo Patient' },
  email: { type: String, lowercase: true, trim: true, sparse: true, unique: true },
  passwordHash: { type: String, select: false },
  age: { type: Number },
  gender: { type: String },
  address: { type: String, trim: true },
  contactNumber: { type: String, trim: true },
  abhaId: { type: String, trim: true },
  medicalHistory: {
    existingDiseases: { type: String, trim: true },
    previousSurgeries: { type: String, trim: true },
    allergies: { type: String, trim: true },
    familyHistory: {
      diabetes: { type: Boolean, default: false },
      stroke: { type: Boolean, default: false },
      hypertension: { type: Boolean, default: false },
      heartDisease: { type: Boolean, default: false },
      cancer: { type: Boolean, default: false },
      other: { type: String, trim: true }
    },
    pastIssues: [{ type: String, trim: true }]
  },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Patient', PatientSchema);
