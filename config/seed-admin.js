
require('dotenv').config();

const bcrypt = require('bcryptjs');

function seedAdmin(db) {
    const email = process.env.ADMIN_EMAIL?.trim();
    const password = process.env.ADMIN_PASSWORD;

    if (!email || !password) {
        console.log('Admin credentials not configured.');
        return;
    }

    if (
        password.length < 12 ||
        ['your_admin_password_here', 'your_secure_password'].includes(password)
    ) {
        throw new Error('Configure a secure admin password.');
    }

    const existing = db.prepare(
        'SELECT user_id, role FROM Users WHERE email = ?'
    ).get(email);

    if (existing) {
        if (existing.role !== 'admin') {
            throw new Error('Admin email belongs to a regular user.');
        }

        console.log('Administrator already exists.');
        return;
    }

    const passwordHash = bcrypt.hashSync(password, 12);

    db.prepare(`
        INSERT INTO Users
        (username, email, password_hash, role)
        VALUES (?, ?, ?, ?)
    `).run('admin', email, passwordHash, 'admin');

    console.log('Administrator created successfully.');
}

module.exports = { seedAdmin };
