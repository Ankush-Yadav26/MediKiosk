const express = require('express');
const router = express.Router();
const { createPatient, getPatient, updatePatient } = require('../controllers/patientController');

router.post('/', createPatient);
router.get('/:id', getPatient);
router.put('/:id', updatePatient);

module.exports = router;
