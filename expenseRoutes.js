const express = require('express');
const router = express.Router();
const requireAuth = require('./auth');
const {
  getCategories,
  suggest,
  addExpense,
  getExpenses,
  updateExpense,
  deleteExpense
} = require('./expenseController');

router.use(requireAuth);

router.get('/categories', getCategories);
router.get('/suggest-category', suggest);
router.post('/', addExpense);
router.get('/', getExpenses);
router.put('/:id', updateExpense);
router.delete('/:id', deleteExpense);

module.exports = router;
