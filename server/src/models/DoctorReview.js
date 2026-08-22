const mongoose = require('mongoose');

const DoctorReviewSchema = new mongoose.Schema({
  patientId: { type: String, required: true },
  summaryId: { type: String, required: true },
  editedSummary: { type: Object, required: true },
  status: { type: String, enum: ['verified'], default: 'verified' },
  doctorName: { type: String, default: 'Demo Doctor' },
  verifiedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('DoctorReview', DoctorReviewSchema);
