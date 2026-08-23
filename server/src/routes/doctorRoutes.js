const express = require('express');
const router = express.Router();
const { getPatients, getPatientDetails, updateSummary, confirmSummary, getDoctorProfile } = require('../controllers/doctorController');
const { verifyDoctorToken } = require('../middleware/auth');

// All doctor routes are protected — doctor must be authenticated
router.use(verifyDoctorToken);

router.get('/profile', getDoctorProfile);
router.get('/patients', getPatients);
router.get('/patient/:patientId', getPatientDetails);
router.put('/summary/:summaryId', updateSummary);
router.post('/summary/:summaryId/confirm', confirmSummary);

module.exports = router;
