const express = require('express');
const router = express.Router();
const { enhanceBullet, generateSummary, suggestSkills } = require('../controllers/aiController');
const { protect } = require('../middleware/auth');

// All AI routes are protected
router.use(protect);

router.post('/enhance-bullet', enhanceBullet);
router.post('/generate-summary', generateSummary);
router.post('/suggest-skills', suggestSkills);

module.exports = router;
