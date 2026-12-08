const { DatabaseSync } = require('node:sqlite');
const { existsSync } = require('node:fs');
const path = require('node:path');

const databasePath = path.join(__dirname, '..', 'database', 'teyvat-solaris.db');
let connection;

function getConnection() {
    if (!connection) {
        if (!existsSync(databasePath)) {
            throw new Error('SQLite database file not found.');
        }

        connection = new DatabaseSync(databasePath);
        connection.exec('PRAGMA foreign_keys = ON');
    }

    return connection;
}

module.exports = { getConnection };