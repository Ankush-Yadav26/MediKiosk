const express = require('express');
const { signup, login, doctorLogin } = require('../controllers/authController');
const multer = require('multer');
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

const router = express.Router();

router.post('/signup', upload.array('medicalReports', 10), signup);
router.post('/login', login);
router.post('/doctor-login', doctorLogin);

module.exports = router;
