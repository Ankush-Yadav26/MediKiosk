const express = require('express');
const router = express.Router();
const { recordConsent } = require('../controllers/consentController');

router.post('/', recordConsent);

module.exports = router;
