const express = require('express');
const router = express.Router();
const { createPatient, getPatient, updatePatient } = require('../controllers/patientController');
const { verifyPatientToken } = require('../middleware/auth');

// Guest/demo patient creation — open (no token needed to register)
router.post('/', createPatient);

// Protected: patient can only read/edit their own data
router.get('/:id', verifyPatientToken, getPatient);
router.put('/:id', verifyPatientToken, updatePatient);

module.exports = router;
