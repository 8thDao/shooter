const low = require('lowdb');
const FileSync = require('lowdb/adapters/FileSync');
const path = require('path');
const fs = require('fs');

// Ensure data directory exists
const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
}

// Database file location
const dbPath = path.join(dataDir, 'db.json');

// Initialize database with FileSync adapter
const adapter = new FileSync(dbPath);
const db = low(adapter);

// Set default data structure
db.defaults({
    users: [],
    transactions: []
}).write();

console.log('LowDB initialized successfully');
console.log('Database file:', dbPath);

module.exports = db;
