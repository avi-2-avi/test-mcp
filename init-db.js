#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// Initialize the database file properly
const dbPath = '.data/app.db';
const dbDir = path.dirname(dbPath);

if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

// Create empty database file
fs.writeFileSync(dbPath, '');

console.log('✅ Database initialized successfully');
