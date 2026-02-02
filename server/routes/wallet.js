const express = require('express');
const router = express.Router();
const walletController = require('../controllers/walletController');
const auth = require('../middleware/auth');

// @route   POST api/wallet/deposit
// @desc    Deposit funds via M-Pesa
// @access  Private
router.post('/deposit', auth, walletController.deposit);

// @route   GET api/wallet/balance
// @desc    Get current balance
// @access  Private
router.get('/balance', auth, walletController.getBalance);

// @route   POST api/wallet/withdraw
// @desc    Withdraw funds to M-Pesa
// @access  Private
router.post('/withdraw', auth, walletController.withdraw);

module.exports = router;
