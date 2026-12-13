
const { DatabaseSync } = require('node:sqlite');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const { seedGames } = require('../config/seed');
const { seedCharacters } = require('../config/seed-characters');
const { seedAdmin } = require('../config/seed-admin');

const schema = readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
const db = new DatabaseSync(path.join(__dirname, 'teyvat-solaris.db'));

try {
    db.exec(schema);
    db.exec('BEGIN IMMEDIATE');

    try {
        seedGames(db);
        seedCharacters(db);
        seedAdmin(db);
        db.exec('COMMIT');
    } catch (error) {
        db.exec('ROLLBACK');
        throw error;
    }

    for (const table of ['Games', 'Characters', 'Users', 'Collections']) {
        const { total } = db.prepare('SELECT COUNT(*) AS total FROM ' + table).get();
        console.log(`${table} = ${total}`);
    }
} finally {
    db.close();
}
