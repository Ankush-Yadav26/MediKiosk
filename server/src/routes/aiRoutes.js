const express = require('express');
const router = express.Router();
const multer = require('multer');
const upload = multer({
	storage: multer.memoryStorage(),
	limits: { fileSize: 10 * 1024 * 1024 }
});
const { extractHistory, nextQuestion, generateSummary, transcribeAudio } = require('../controllers/aiController');

router.post('/extract-history', extractHistory);
router.post('/next-question', nextQuestion);
router.post('/generate-summary', generateSummary);
router.post('/transcribe', upload.single('audio'), transcribeAudio);

module.exports = router;
