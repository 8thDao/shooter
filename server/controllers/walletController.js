const User = require('../models/User');
const Transaction = require('../models/Transaction');

exports.deposit = async (req, res) => {
    try {
        const { amount, phoneNumber } = req.body;
        const userId = req.user.id;

        if (!amount || amount <= 0) {
            return res.status(400).json({ message: 'Invalid amount' });
        }

        // MOCK M-PESA STK PUSH
        console.log(`Initiating M-Pesa STK Push to ${phoneNumber} for KES ${amount}`);

        // Simulate successful transaction after delay
        setTimeout(async () => {
            console.log(`M-Pesa Payment Confirmed for ${phoneNumber}`);

            try {
                // Update User Balance
                await User.updateBalance(userId, parseFloat(amount));

                // Create Transaction Record
                await Transaction.createTransaction({
                    userId,
                    type: 'deposit',
                    amount: parseFloat(amount),
                    mpesaDetails: {
                        phoneNumber,
                        receiptNumber: `MPESA_${Date.now()}`
                    },
                    status: 'completed'
                });
            } catch (err) {
                console.error('Deposit update error:', err);
            }
        }, 3000);

        // Return pending status immediately
        res.json({ message: 'STK Push initiated. Check your phone.', status: 'pending' });

    } catch (err) {
        console.error('Deposit Error:', err);
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.getBalance = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.json({ balance: user.walletBalance || 0 });
    } catch (err) {
        console.error('Get Balance Error:', err);
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.withdraw = async (req, res) => {
    try {
        const { amount, phoneNumber } = req.body;
        const userId = req.user.id;

        if (!amount || amount <= 0) {
            return res.status(400).json({ message: 'Invalid amount' });
        }

        // Check user balance
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (user.walletBalance < amount) {
            return res.status(400).json({ message: 'Insufficient balance' });
        }

        // MOCK M-PESA B2C PAYMENT
        console.log(`Initiating M-Pesa B2C to ${phoneNumber} for KES ${amount}`);

        // Deduct balance immediately
        await User.updateBalance(userId, -parseFloat(amount));

        // Create Transaction Record
        await Transaction.createTransaction({
            userId,
            type: 'withdrawal',
            amount: parseFloat(amount),
            mpesaDetails: {
                phoneNumber,
                transactionId: `B2C_${Date.now()}`
            },
            status: 'completed'
        });

        // Simulate processing
        setTimeout(() => {
            console.log(`M-Pesa B2C Completed to ${phoneNumber} for KES ${amount}`);
        }, 2000);

        res.json({
            message: 'Withdrawal initiated. Funds will be sent to your M-Pesa.',
            newBalance: user.walletBalance - amount
        });

    } catch (err) {
        console.error('Withdraw Error:', err);
        res.status(500).json({ message: 'Server Error' });
    }
};

