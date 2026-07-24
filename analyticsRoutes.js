const express = require('express');
const router = express.Router();
const requireAuth = require('./auth');
const { getSummary, getReport, getBudget, setBudget } = require('./analyticsController');
router.use(requireAuth);

router.get('/summary', getSummary);
router.get('/report', getReport);
router.get('/budget', getBudget);
router.post('/budget', setBudget);

module.exports = router;
