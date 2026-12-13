const { getConnection } = require('../config/database');

function requireAdmin(req, res, next) {
    if (!req.session || !req.session.user) {
        return res.redirect('/auth/login');
    }

    try {
        const db = getConnection();

        const user = db.prepare(`
            SELECT role FROM Users
            WHERE user_id = ?
        `).get(req.session.user.id);

        if (!user || user.role !== 'admin') {
            return res.status(403).send('Access denied.');
        }

        return next();
    } catch (error) {
        console.error('Admin access error:', error);
        return res.status(500).send('Internal server error.');
    }
}

module.exports = { requireAdmin };