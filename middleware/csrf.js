const crypto = require('node:crypto');

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

function generateCsrfToken() {
    return crypto.randomBytes(32).toString('hex');
}

function tokensMatch(expectedToken, submittedToken) {
    if (typeof expectedToken !== 'string' || typeof submittedToken !== 'string') {
        return false;
    }

    const expectedBuffer = Buffer.from(expectedToken, 'utf8');
    const submittedBuffer = Buffer.from(submittedToken, 'utf8');

    if (expectedBuffer.length === 0 || expectedBuffer.length !== submittedBuffer.length) {
        return false;
    }

    return crypto.timingSafeEqual(expectedBuffer, submittedBuffer);
}

/**
 * Synchronizer-token CSRF middleware backed by express-session.
 * Ensures every session has a CSRF token exposed via res.locals.csrfToken
 * and validates state-changing requests before route handlers execute.
 */
function csrfProtection(req, res, next) {
    if (!req.session) {
        return res.status(500).send('Session middleware is not configured.');
    }

    if (!req.session.csrfToken) {
        req.session.csrfToken = generateCsrfToken();
    }

    res.locals.csrfToken = req.session.csrfToken;

    if (SAFE_METHODS.has(req.method)) {
        return next();
    }

    const submittedToken = req.body?._csrf || req.get('x-csrf-token');
    if (!tokensMatch(req.session.csrfToken, submittedToken)) {
        return res.status(403).send('Invalid or missing CSRF token.');
    }

    return next();
}

module.exports = { csrfProtection, generateCsrfToken };
