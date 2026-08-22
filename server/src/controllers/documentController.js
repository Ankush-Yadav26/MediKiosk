const Document = require('../models/Document');
const DocumentExtraction = require('../models/DocumentExtraction');
const aiProvider = require('../services/ai/AIProvider');
const fs = require('fs');

exports.uploadDocument = async (req, res, next) => {
  try {
    const { patientId } = req.body;
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });

    const doc = new Document({
      patientId,
      fileName: req.file.originalname,
      fileType: req.file.mimetype,
      filePath: req.file.path,
      documentType: 'unknown'
    });
    await doc.save();
    res.status(201).json({ success: true, data: doc });
  } catch (err) {
    next(err);
  }
};

exports.processDocument = async (req, res, next) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ success: false, message: 'Document not found' });
    
    doc.processingStatus = 'processing';
    await doc.save();

    const extraction = await aiProvider.extractDocument({
      buffer: fs.readFileSync(doc.filePath),
      mimeType: doc.fileType || 'application/octet-stream',
      fileName: doc.fileName
    });
    
    doc.documentType = extraction.documentType || 'unknown';
    doc.processingStatus = 'processed';
    await doc.save();

    const docExt = new DocumentExtraction({
      documentId: doc._id,
      ...extraction
    });
    await docExt.save();

    res.status(200).json({ success: true, data: docExt });
  } catch (err) {
    next(err);
  }
};

exports.getPatientDocuments = async (req, res, next) => {
  try {
    const docs = await Document.find({ patientId: req.params.patientId });
    res.status(200).json({ success: true, data: docs });
  } catch (err) {
    next(err);
  }
};
