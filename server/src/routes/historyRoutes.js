const express = require('express');
const router = express.Router();
const { startHistory, updateHistory, getHistory } = require('../controllers/historyController');

router.post('/start', startHistory);
router.post('/update', updateHistory);
router.get('/:sessionId', getHistory);

module.exports = router;
