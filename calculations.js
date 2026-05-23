/**
 * utils/calculations.js
 *
 * Pure utility functions for budget stats.
 * No side effects, no imports — easy to unit test later.
 */

/**
 * Compute dashboard stats from entries + target.
 *
 * @param {Entry[]} entries
 * @param {number} targetAmount
 * @returns {Stats}
 */
export const computeStats = (entries = [], targetAmount = 500) => {
  if (!entries.length) {
    return {
      totalCollection: 0,
      successfulDays: 0,
      unsuccessfulDays: 0,
      totalDays: 0,
      successRate: 0,
      targetAmount,
    };
  }

  let totalCollection = 0;
  let successfulDays = 0;
  let unsuccessfulDays = 0;

  for (const entry of entries) {
    const amount = Number(entry.amount) || 0;
    totalCollection += amount;

    if (amount >= targetAmount) {
      successfulDays++;
    } else {
      unsuccessfulDays++;
    }
  }

  const totalDays = entries.length;
  const successRate =
    totalDays > 0 ? Math.round((successfulDays / totalDays) * 100) : 0;

  return {
    totalCollection,
    successfulDays,
    unsuccessfulDays,
    totalDays,
    successRate,
    targetAmount,
  };
};

/**
 * Check if a single entry is successful.
 * @param {number} amount
 * @param {number} targetAmount
 * @returns {boolean}
 */
export const isSuccessfulDay = (amount, targetAmount = 500) =>
  Number(amount) >= Number(targetAmount);

/**
 * Format a number as Indian rupee currency string.
 * e.g. 12500 → "₹12,500"
 * @param {number} value
 * @returns {string}
 */
export const formatRupees = (value) => {
  const num = Number(value) || 0;
  return '₹' + num.toLocaleString('en-IN');
};

/**
 * Parse a date string "YYYY-MM-DD" into a display label.
 * e.g. "2024-01-15" → "15 Jan 2024"
 * @param {string} dateStr
 * @returns {string}
 */
export const formatDisplayDate = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

/**
 * Get today's date as ISO string "YYYY-MM-DD".
 * @returns {string}
 */
export const todayISO = () => {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};
