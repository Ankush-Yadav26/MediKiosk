const mongoose = require('mongoose');

const DocumentSchema = new mongoose.Schema({
  patientId: { type: String, required: true },
  fileName: { type: String, required: true },
  fileType: { type: String },
  filePath: { type: String, required: true },
  documentType: { type: String },
  healthEvent: { type: String },
  processingStatus: { type: String, enum: ['pending', 'processing', 'processed', 'failed'], default: 'pending' },
  uploadedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Document', DocumentSchema);
