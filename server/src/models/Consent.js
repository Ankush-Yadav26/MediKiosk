const mongoose = require('mongoose');

const ConsentSchema = new mongoose.Schema({
  patientId: { type: String, required: true },
  status: { type: String, enum: ['given', 'declined'], required: true },
  timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Consent', ConsentSchema);
