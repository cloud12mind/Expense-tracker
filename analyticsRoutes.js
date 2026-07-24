const express = require('express');
const router = express.Router();
const requireAuth = require('../middleware/auth');
const { getSummary, getReport, getBudget, setBudget } = require('../controllers/analyticsController');

router.use(requireAuth);

router.get('/summary', getSummary);
router.get('/report', getReport);
router.get('/budget', getBudget);
router.post('/budget', setBudget);

module.exports = router;
