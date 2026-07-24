// ============================================================
// Smart Categorizer
// A lightweight, fully-offline "AI" classifier: it reads the
// description of an expense and matches it against curated
// keyword sets to guess the most likely category. No external
// API or internet connection is needed for this to work.
// ============================================================

const CATEGORY_KEYWORDS = {
  'Food & Dining': [
    'pizza', 'burger', 'restaurant', 'cafe', 'coffee', 'swiggy', 'zomato',
    'lunch', 'dinner', 'breakfast', 'snack', 'food', 'dominos', 'mcdonald',
    'kfc', 'starbucks', 'canteen', 'bakery', 'dhaba', 'biryani', 'juice'
  ],
  'Groceries': [
    'grocery', 'groceries', 'supermarket', 'vegetables', 'fruits', 'milk',
    'bigbasket', 'blinkit', 'zepto', 'kirana', 'market', 'ration'
  ],
  'Transport': [
    'uber', 'ola', 'taxi', 'cab', 'bus', 'train', 'metro', 'petrol',
    'fuel', 'diesel', 'auto', 'rickshaw', 'parking', 'toll', 'flight ticket'
  ],
  'Shopping': [
    'amazon', 'flipkart', 'myntra', 'clothes', 'clothing', 'shoes', 'mall',
    'shopping', 'electronics', 'gadget', 'accessories', 'apparel'
  ],
  'Entertainment': [
    'movie', 'netflix', 'spotify', 'cinema', 'pvr', 'inox', 'game',
    'gaming', 'concert', 'party', 'youtube premium', 'prime video',
    'hotstar', 'outing'
  ],
  'Bills & Utilities': [
    'electricity', 'wifi', 'internet', 'recharge', 'mobile bill', 'rent',
    'water bill', 'gas bill', 'subscription', 'broadband', 'dth'
  ],
  'Health & Fitness': [
    'gym', 'medicine', 'doctor', 'hospital', 'pharmacy', 'medical',
    'fitness', 'yoga', 'clinic', 'dentist', 'health'
  ],
  'Education': [
    'book', 'books', 'course', 'tuition', 'fees', 'udemy', 'coaching',
    'stationery', 'exam', 'college', 'school', 'workshop'
  ],
  'Travel': [
    'flight', 'hotel booking', 'trip', 'vacation', 'airbnb', 'holiday',
    'booking.com', 'makemytrip', 'goibibo', 'tour'
  ]
};

const CATEGORY_LIST = [...Object.keys(CATEGORY_KEYWORDS), 'Others'];

/**
 * Guesses a category for a free-text expense description.
 * Returns { category, confidence, matchedKeyword } — confidence is
 * 'high' when a keyword was found, 'low' (Others) when nothing matched.
 */
function suggestCategory(description) {
  if (!description || typeof description !== 'string') {
    return { category: 'Others', confidence: 'low', matchedKeyword: null };
  }

  const text = description.toLowerCase();

  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    for (const keyword of keywords) {
      if (text.includes(keyword)) {
        return { category, confidence: 'high', matchedKeyword: keyword };
      }
    }
  }

  return { category: 'Others', confidence: 'low', matchedKeyword: null };
}

module.exports = { suggestCategory, CATEGORY_LIST, CATEGORY_KEYWORDS };
