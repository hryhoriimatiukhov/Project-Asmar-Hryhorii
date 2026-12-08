const { getConnection } = require('./database');

const db = getConnection();

try {
    const { foreign_keys } = db.prepare('PRAGMA foreign_keys').get();
    if (foreign_keys !== 1) {
        throw new Error('Foreign key enforcement is disabled.');
    }

    const { integrity_check } = db.prepare('PRAGMA integrity_check').get();
    if (integrity_check !== 'ok') {
        throw new Error('Database integrity check failed.');
    }

    const violations = db.prepare('PRAGMA foreign_key_check').all();
    if (violations.length > 0) {
        throw new Error('Foreign key violations found.');
    }

    console.log('SQLite connection OK');
    console.log('Database integrity OK');
    console.log('Foreign keys OK');
} finally {
    db.close();
}
