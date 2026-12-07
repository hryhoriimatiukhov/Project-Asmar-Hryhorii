const express = require('express');
const bcrypt = require('bcryptjs');
const { getConnection } = require('../config/database');

const router = express.Router();

function escapeSql(value) {
    return String(value).replace(/'/g, "''");
}

// Registration page
router.get('/register', (req, res) => {
    res.render('register', { error: null });
});

// Login page
router.get('/login', (req, res) => {
    res.render('login', { error: null });
});

// Register new user
router.post('/register', async (req, res) => {
    try {
        const { username, email, password } = req.body;

        if (!username || !email || !password) {
            return res.status(400).render('register', {
                error: 'Please fill in all fields.'
            });
        }

        if (username.trim().length > 50 ||
            email.trim().length > 100 ||
            password.length < 8) {
            return res.status(400).render('register', {
                error: 'Username and email are too long, or password is shorter than 8 characters.'
            });
        }

        const cleanUsername = username.trim();
        const cleanEmail = email.trim().toLowerCase();

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
            return res.status(400).render('register', {
                error: 'Please enter a valid email address.'
            });
        }

        const usernameSql = escapeSql(cleanUsername);
        const emailSql = escapeSql(cleanEmail);

        const connection = await getConnection();

        const existingUser = await connection.query(`
            SELECT user_id
            FROM Users
            WHERE username = '${usernameSql}'
               OR email = '${emailSql}'
        `);

        if (existingUser.length > 0) {
            return res.status(409).render('register', {
                error: 'Username or email is already registered.'
            });
        }

        const passwordHash = await bcrypt.hash(password, 12);
        const hashSql = escapeSql(passwordHash);

        await connection.query(`
            INSERT INTO Users (username, email, password_hash, role)
            VALUES (
                '${usernameSql}',
                '${emailSql}',
                '${hashSql}',
                'user'
            )
        `);

        console.log('REGISTRATION SUCCESS:', cleanEmail);
        res.redirect('/auth/login');

    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).render('register', {
            error: 'Registration failed. Please try again.'
        });
    }
});

// Login existing user
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        console.log('LOGIN ATTEMPT:', email);

        if (!email || !password) {
            return res.status(400).render('login', {
                error: 'Please enter your email and password.'
            });
        }

        const emailSql = escapeSql(email.trim().toLowerCase());
        const connection = await getConnection();

        const users = await connection.query(`
            SELECT user_id, username, email, password_hash, role
            FROM Users
            WHERE email = '${emailSql}'
        `);

        if (users.length === 0) {
            console.log('LOGIN FAILED: User not found');

            return res.status(401).render('login', {
                error: 'Invalid email or password.'
            });
        }

        const user = users[0];

        const passwordMatches = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!passwordMatches) {
            console.log('LOGIN FAILED: Incorrect password');

            return res.status(401).render('login', {
                error: 'Invalid email or password.'
            });
        }

        req.session.user = {
            id: user.user_id,
            username: user.username,
            email: user.email,
            role: user.role
        };

        console.log('LOGIN SESSION:', req.session.user);

        req.session.save((error) => {
            if (error) {
                console.error('Session save error:', error);
                return res.status(500).send('Could not save login session.');
            }

            console.log('SESSION SAVED SUCCESSFULLY');
            res.redirect('/');
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).render('login', {
            error: 'Login failed. Please try again.'
        });
    }
});

// Logout user
router.post('/logout', (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            console.error('Logout error:', error);
            return res.status(500).send('Could not log out.');
        }

        console.log('USER LOGGED OUT');
        res.redirect('/');
    });
});

module.exports = router;

