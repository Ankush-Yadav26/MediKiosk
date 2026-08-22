const express = require('express');
const router = express.Router();
const { getPatients, getPatientDetails, updateSummary, confirmSummary } = require('../controllers/doctorController');

router.get('/patients', getPatients);
router.get('/patient/:patientId', getPatientDetails);
router.put('/summary/:summaryId', updateSummary);
router.post('/summary/:summaryId/confirm', confirmSummary);

module.exports = router;
