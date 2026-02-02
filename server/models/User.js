const db = require('../config/database');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

// Create a new user
const createUser = async ({ username, password, phoneNumber }) => {
    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const id = uuidv4();
    const userData = {
        id,
        username,
        password: hashedPassword,
        phoneNumber: phoneNumber || '',
        walletBalance: 0,
        matchHistory: [],
        createdAt: new Date().toISOString()
    };

    db.get('users').push(userData).write();
    return userData;
};

// Find user by username
const findByUsername = async (username) => {
    return db.get('users').find({ username }).value() || null;
};

// Find user by ID
const findById = async (id) => {
    return db.get('users').find({ id }).value() || null;
};

// Update user balance
const updateBalance = async (id, amount) => {
    const user = db.get('users').find({ id }).value();
    if (!user) return null;

    const newBalance = (user.walletBalance || 0) + amount;
    db.get('users').find({ id }).assign({ walletBalance: newBalance }).write();

    return { ...user, walletBalance: newBalance };
};

// Save/Update user (for general updates)
const saveUser = async (id, updateData) => {
    db.get('users').find({ id }).assign(updateData).write();
    return db.get('users').find({ id }).value();
};

// Compare password
const comparePassword = async (plainPassword, hashedPassword) => {
    return bcrypt.compare(plainPassword, hashedPassword);
};

module.exports = {
    createUser,
    findByUsername,
    findById,
    updateBalance,
    saveUser,
    comparePassword
};
