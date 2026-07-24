const pool = require('../config/db');
const { getPeriodBounds } = require('../utils/period');

// GET /api/analytics/summary?period=week|month|year
// Returns totals, category breakdown, top/least category, trend for charts,
// and a comparison against the previous equivalent period.
async function getSummary(req, res) {
  try {
    const period = ['week', 'month', 'year'].includes(req.query.period) ? req.query.period : 'month';
    const { currentStart, currentEnd, previousStart, previousEnd } = getPeriodBounds(period);

    const [currentRows] = await pool.query(
      'SELECT amount, category, expense_date FROM expenses WHERE user_id = ? AND expense_date BETWEEN ? AND ?',
      [req.userId, currentStart, currentEnd]
    );

    const [previousRows] = await pool.query(
      'SELECT amount FROM expenses WHERE user_id = ? AND expense_date BETWEEN ? AND ?',
      [req.userId, previousStart, previousEnd]
    );

    const totalSpent = currentRows.reduce((sum, r) => sum + Number(r.amount), 0);
    const previousTotal = previousRows.reduce((sum, r) => sum + Number(r.amount), 0);

    // Group by category
    const byCategory = {};
    for (const row of currentRows) {
      byCategory[row.category] = (byCategory[row.category] || 0) + Number(row.amount);
    }

    const categoryBreakdown = Object.entries(byCategory)
      .map(([category, amount]) => ({
        category,
        amount: Number(amount.toFixed(2)),
        percentage: totalSpent > 0 ? Number(((amount / totalSpent) * 100).toFixed(1)) : 0
      }))
      .sort((a, b) => b.amount - a.amount);

    const topCategory = categoryBreakdown.length > 0 ? categoryBreakdown[0] : null;
    const leastCategory = categoryBreakdown.length > 0 ? categoryBreakdown[categoryBreakdown.length - 1] : null;

    const percentChange = previousTotal > 0
      ? Number((((totalSpent - previousTotal) / previousTotal) * 100).toFixed(1))
      : null;

    // Daily totals, for the trend chart
    const dailyTotals = {};
    for (const row of currentRows) {
      const day = row.expense_date instanceof Date
        ? row.expense_date.toISOString().slice(0, 10)
        : String(row.expense_date).slice(0, 10);
      dailyTotals[day] = (dailyTotals[day] || 0) + Number(row.amount);
    }
    const trend = Object.entries(dailyTotals)
      .map(([date, amount]) => ({ date, amount: Number(amount.toFixed(2)) }))
      .sort((a, b) => a.date.localeCompare(b.date));

    res.json({
      period,
      totalSpent: Number(totalSpent.toFixed(2)),
      previousTotal: Number(previousTotal.toFixed(2)),
      percentChange,
      categoryBreakdown,
      topCategory,
      leastCategory,
      trend
    });
  } catch (err) {
    console.error('Summary error:', err);
    res.status(500).json({ error: 'Could not build your spending summary.' });
  }
}

// GET /api/analytics/report?period=week|month|year
// Turns the numbers into plain-English insight sentences.
async function getReport(req, res) {
  try {
    const period = ['week', 'month', 'year'].includes(req.query.period) ? req.query.period : 'month';
    const { currentStart, currentEnd } = getPeriodBounds(period);

    const [rows] = await pool.query(
      'SELECT amount, category FROM expenses WHERE user_id = ? AND expense_date BETWEEN ? AND ?',
      [req.userId, currentStart, currentEnd]
    );

    const [[user]] = await pool.query('SELECT monthly_budget FROM users WHERE id = ?', [req.userId]);

    const insights = [];

    if (rows.length === 0) {
      insights.push("You haven't logged any expenses for this period yet. Add one to start seeing insights!");
      return res.json({ period, insights });
    }

    const total = rows.reduce((s, r) => s + Number(r.amount), 0);
    const byCategory = {};
    for (const r of rows) byCategory[r.category] = (byCategory[r.category] || 0) + Number(r.amount);

    const sorted = Object.entries(byCategory).sort((a, b) => b[1] - a[1]);
    const [topCat, topAmt] = sorted[0];
    const [leastCat, leastAmt] = sorted[sorted.length - 1];
    const topPct = ((topAmt / total) * 100).toFixed(0);

    insights.push(`Your biggest spending category is ${topCat} — ₹${topAmt.toFixed(2)} (${topPct}% of this ${period}'s spending).`);

    if (sorted.length > 1) {
      insights.push(`Your smallest spending category is ${leastCat} — just ₹${leastAmt.toFixed(2)}.`);
    }

    insights.push(`You spent a total of ₹${total.toFixed(2)} across ${rows.length} expense${rows.length === 1 ? '' : 's'} this ${period}.`);

    if (sorted.length >= 3) {
      const topThreeTotal = sorted.slice(0, 3).reduce((s, [, amt]) => s + amt, 0);
      const topThreePct = ((topThreeTotal / total) * 100).toFixed(0);
      insights.push(`Your top 3 categories make up ${topThreePct}% of everything you spent this ${period}.`);
    }

    if (period === 'month' && user && user.monthly_budget) {
      const budget = Number(user.monthly_budget);
      const usedPct = ((total / budget) * 100).toFixed(0);
      if (total > budget) {
        insights.push(`⚠️ You've gone over your ₹${budget.toFixed(2)} monthly budget by ₹${(total - budget).toFixed(2)}.`);
      } else {
        insights.push(`You've used ${usedPct}% of your ₹${budget.toFixed(2)} monthly budget — ₹${(budget - total).toFixed(2)} left.`);
      }
    }

    res.json({ period, insights });
  } catch (err) {
    console.error('Report error:', err);
    res.status(500).json({ error: 'Could not generate your report.' });
  }
}

// GET /api/analytics/budget
async function getBudget(req, res) {
  try {
    const [[user]] = await pool.query('SELECT monthly_budget FROM users WHERE id = ?', [req.userId]);
    const { currentStart, currentEnd } = getPeriodBounds('month');
    const [rows] = await pool.query(
      'SELECT COALESCE(SUM(amount), 0) AS total FROM expenses WHERE user_id = ? AND expense_date BETWEEN ? AND ?',
      [req.userId, currentStart, currentEnd]
    );

    res.json({
      monthlyBudget: user.monthly_budget ? Number(user.monthly_budget) : null,
      spentThisMonth: Number(rows[0].total)
    });
  } catch (err) {
    console.error('Get budget error:', err);
    res.status(500).json({ error: 'Could not load your budget.' });
  }
}

// POST /api/analytics/budget  { monthlyBudget }
async function setBudget(req, res) {
  try {
    const { monthlyBudget } = req.body;
    if (monthlyBudget === undefined || isNaN(monthlyBudget) || Number(monthlyBudget) < 0) {
      return res.status(400).json({ error: 'Please enter a valid budget amount.' });
    }
    await pool.query('UPDATE users SET monthly_budget = ? WHERE id = ?', [monthlyBudget, req.userId]);
    res.json({ message: 'Budget saved.', monthlyBudget: Number(monthlyBudget) });
  } catch (err) {
    console.error('Set budget error:', err);
    res.status(500).json({ error: 'Could not save your budget.' });
  }
}

module.exports = { getSummary, getReport, getBudget, setBudget };
