require('dotenv').config();
const session = require('express-session');
const express = require('express');
const path = require('path');
const { getConnection } = require('./config/database');
const { csrfProtection } = require('./middleware/csrf');

const authRoutes = require('./routes/authRoutes');
const characterRoutes = require('./routes/characterRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();
const PORT = 3000;

// View engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: 'lax',
        maxAge: 1000 * 60 * 60 * 24
    }
}));

app.use(csrfProtection);

app.use((req, res, next) => {
    res.locals.user = req.session.user || null;
    next();
});

// Routes
app.use('/auth', authRoutes);
app.use('/characters', characterRoutes);
app.use('/admin', adminRoutes);

// Home route
app.get('/', async (req, res) => {
    try {
        const connection = await getConnection();
        const games = connection.prepare('SELECT * FROM Games').all();

        res.render('home', { games });
    } catch (error) {
        console.error('Home page error:', error);
        res.status(500).send('Database connection error');
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`Teyvat & Solaris running at http://localhost:${PORT}`);
});
