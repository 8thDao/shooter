const db = require('../config/database');
const { v4: uuidv4 } = require('uuid');

// Create a new transaction
const createTransaction = async ({ userId, type, amount, mpesaDetails, status }) => {
    const id = uuidv4();
    const transactionData = {
        id,
        userId,
        type,
        amount,
        mpesaDetails: mpesaDetails || {},
        status: status || 'pending',
        date: new Date().toISOString()
    };

    db.get('transactions').push(transactionData).write();
    return transactionData;
};

// Find transactions by user ID
const findByUserId = async (userId) => {
    return db.get('transactions')
        .filter({ userId })
        .sortBy('date')
        .reverse()
        .value();
};

// Update transaction status
const updateStatus = async (id, status) => {
    db.get('transactions').find({ id }).assign({ status }).write();
    return db.get('transactions').find({ id }).value();
};

module.exports = {
    createTransaction,
    findByUserId,
    updateStatus
};
