const pool = require('../config/db');
const { suggestCategory, CATEGORY_LIST } = require('../utils/categorizer');
const { getPeriodBounds } = require('../utils/period');

// GET /api/expenses/categories
function getCategories(req, res) {
  res.json({ categories: CATEGORY_LIST });
}

// GET /api/expenses/suggest-category?description=...
function suggest(req, res) {
  const description = req.query.description || '';
  const result = suggestCategory(description);
  res.json(result);
}

// POST /api/expenses
async function addExpense(req, res) {
  try {
    const { amount, description, category, date } = req.body;

    if (!amount || isNaN(amount) || Number(amount) <= 0) {
      return res.status(400).json({ error: 'Please enter a valid amount greater than 0.' });
    }

    const expenseDate = date || new Date().toISOString().slice(0, 10);

    // If the user didn't pick a category, let the categorizer guess one
    const finalCategory = category && category.trim() !== ''
      ? category
      : suggestCategory(description).category;

    const [result] = await pool.query(
      'INSERT INTO expenses (user_id, amount, category, description, expense_date) VALUES (?, ?, ?, ?, ?)',
      [req.userId, amount, finalCategory, description || null, expenseDate]
    );

    res.status(201).json({
      message: 'Expense added.',
      expense: {
        id: result.insertId,
        amount: Number(amount),
        category: finalCategory,
        description: description || null,
        expense_date: expenseDate
      }
    });
  } catch (err) {
    console.error('Add expense error:', err);
    res.status(500).json({ error: 'Something went wrong while saving your expense.' });
  }
}

// GET /api/expenses?period=week|month|year&category=Food
async function getExpenses(req, res) {
  try {
    const { period, category } = req.query;
    let query = 'SELECT * FROM expenses WHERE user_id = ?';
    const params = [req.userId];

    if (period) {
      const { currentStart, currentEnd } = getPeriodBounds(period);
      query += ' AND expense_date BETWEEN ? AND ?';
      params.push(currentStart, currentEnd);
    }
    if (category) {
      query += ' AND category = ?';
      params.push(category);
    }
    query += ' ORDER BY expense_date DESC, id DESC';

    const [rows] = await pool.query(query, params);
    res.json({ expenses: rows });
  } catch (err) {
    console.error('Get expenses error:', err);
    res.status(500).json({ error: 'Could not load your expenses.' });
  }
}

// PUT /api/expenses/:id
async function updateExpense(req, res) {
  try {
    const { id } = req.params;
    const { amount, description, category, date } = req.body;

    const [existing] = await pool.query('SELECT id FROM expenses WHERE id = ? AND user_id = ?', [id, req.userId]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Expense not found.' });
    }

    await pool.query(
      'UPDATE expenses SET amount = ?, description = ?, category = ?, expense_date = ? WHERE id = ? AND user_id = ?',
      [amount, description || null, category, date, id, req.userId]
    );

    res.json({ message: 'Expense updated.' });
  } catch (err) {
    console.error('Update expense error:', err);
    res.status(500).json({ error: 'Something went wrong while updating your expense.' });
  }
}

// DELETE /api/expenses/:id
async function deleteExpense(req, res) {
  try {
    const { id } = req.params;
    const [result] = await pool.query('DELETE FROM expenses WHERE id = ? AND user_id = ?', [id, req.userId]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Expense not found.' });
    }

    res.json({ message: 'Expense deleted.' });
  } catch (err) {
    console.error('Delete expense error:', err);
    res.status(500).json({ error: 'Something went wrong while deleting your expense.' });
  }
}

module.exports = { getCategories, suggest, addExpense, getExpenses, updateExpense, deleteExpense };
