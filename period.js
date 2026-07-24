// Shared helper so every controller calculates "this week / month / year"
// (and the equivalent previous period, for comparisons) the exact same way.

function subtractPeriod(date, period) {
  const d = new Date(date);
  if (period === 'week') d.setDate(d.getDate() - 7);
  else if (period === 'year') d.setFullYear(d.getFullYear() - 1);
  else d.setMonth(d.getMonth() - 1); // default: month
  return d;
}

function toSqlDate(d) {
  return d.toISOString().slice(0, 10);
}

/**
 * Returns the current period's date range and the immediately-preceding
 * period of the same length, all as 'YYYY-MM-DD' strings ready for SQL.
 */
function getPeriodBounds(period) {
  const now = new Date();
  const currentStart = subtractPeriod(now, period);
  const previousStart = subtractPeriod(currentStart, period);

  return {
    currentStart: toSqlDate(currentStart),
    currentEnd: toSqlDate(now),
    previousStart: toSqlDate(previousStart),
    previousEnd: toSqlDate(currentStart)
  };
}

module.exports = { getPeriodBounds };
