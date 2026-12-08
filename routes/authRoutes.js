const express = require('express');
const bcrypt = require('bcryptjs');
const { getConnection } = require('../config/database');
const { generateCsrfToken } = require('../middleware/csrf');

const router = express.Router();

router.get('/register', (req, res) => {
    res.render('register', { error: null });
});

router.get('/login', (req, res) => {
    res.render('login', { error: null });
});

router.post('/register', async (req, res) => {
    const { username, email, password } = req.body || {};

    if (
        typeof username !== 'string' ||
        typeof email !== 'string' ||
        typeof password !== 'string'
    ) {
        return res.status(400).render('register', {
            error: 'Please fill in all fields.'
        });
    }

    const cleanUsername = username.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanUsername || cleanUsername.length > 50) {
        return res.status(400).render('register', {
            error: 'Enter a username between 1 and 50 characters.'
        });
    }

    if (cleanEmail.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return res.status(400).render('register', {
            error: 'Please enter a valid email address (maximum 100 characters).'
        });
    }

    if (password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
        return res.status(400).render('register', {
            error: 'Use at least 8 characters and no more than 72 bytes for your password.'
        });
    }

    try {
        const db = getConnection();
        const passwordHash = await bcrypt.hash(password, 12);

        const result = db.prepare(`
            INSERT INTO Users (username, email, password_hash, role)
            VALUES (?, ?, ?, 'user')
            ON CONFLICT DO NOTHING
        `).run(cleanUsername, cleanEmail, passwordHash);

        if (result.changes === 0) {
            return res.status(409).render('register', {
                error: 'Username or email is already registered.'
            });
        }

        return res.redirect(303, '/auth/login');
    } catch (error) {
        console.error('Registration failed:', error.code);
        return res.status(500).render('register', {
            error: 'Registration failed. Please try again.'
        });
    }
});

router.post('/login', async (req, res) => {
    const { email, password } = req.body || {};

    if (typeof email !== 'string' || typeof password !== 'string' ||
        !email.trim() || !password) {
        return res.status(400).render('login', {
            error: 'Please enter your email and password.'
        });
    }

    try {
        const db = getConnection();
        const user = db.prepare(`
            SELECT user_id, username, email, password_hash, role
            FROM Users
            WHERE email = ?
        `).get(email.trim().toLowerCase());

        if (!user || !(await bcrypt.compare(password, user.password_hash))) {
            return res.status(401).render('login', {
                error: 'Invalid email or password.'
            });
        }

        req.session.regenerate((error) => {
            if (error) {
                return res.status(500).render('login', {
                    error: 'Could not start your session. Please try again.'
                });
            }

            req.session.user = {
                id: user.user_id,
                username: user.username,
                email: user.email,
                role: user.role
            };
            req.session.csrfToken = generateCsrfToken();

            req.session.save((saveError) => {
                if (saveError) {
                    return res.status(500).render('login', {
                        error: 'Could not save your session. Please try again.'
                    });
                }

                return res.redirect(303, '/');
            });
        });
    } catch (error) {
        console.error('Login failed:', error.code);
        return res.status(500).render('login', {
            error: 'Login failed. Please try again.'
        });
    }
});

router.post('/logout', (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            return res.status(500).send('Could not log out. Please try again.');
        }

        res.clearCookie('connect.sid', { path: '/' });
        return res.redirect(303, '/');
    });
});

module.exports = router;
