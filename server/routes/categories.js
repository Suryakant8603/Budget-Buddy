const express = require('express');

const router = express.Router();

const categories = {
  income: ['Salary', 'Freelance', 'Investment', 'Bonus', 'Other'],
  expense: ['Food', 'Transport', 'Entertainment', 'Utilities', 'Shopping', 'Health', 'Education', 'Other']
};

router.get('/', (req, res) => {
  res.json(categories);
});

module.exports = router;
