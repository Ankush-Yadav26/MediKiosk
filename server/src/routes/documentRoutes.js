const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { uploadDocument, processDocument, getPatientDocuments } = require('../controllers/documentController');

// uploads/ is gitignored, so a fresh deploy has to create it
require('fs').mkdirSync('uploads', { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Basic root level uploads folder for MVP
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});
const upload = multer({ storage });

router.post('/upload', upload.single('file'), uploadDocument);
router.post('/:id/process', processDocument);
router.get('/patient/:patientId', getPatientDocuments);

module.exports = router;
