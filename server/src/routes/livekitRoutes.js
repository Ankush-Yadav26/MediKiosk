const express = require('express');
const router = express.Router();
const { getLiveKitToken } = require('../controllers/livekitController');

router.post('/token', getLiveKitToken);

module.exports = router;
