const express = require('express');
const { getConnection } = require('../config/database');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

const ALLOWED_STATUSES = ['Not Started', 'In Progress', 'Built', 'Maxed'];

function parsePositiveInt(value) {
    if (typeof value !== 'string' && typeof value !== 'number') {
        return null;
    }

    const normalized = String(value).trim();
    if (!/^[1-9]\d*$/.test(normalized)) {
        return null;
    }

    const parsed = Number(normalized);
    return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
}

function parseLevel(value) {
    if (typeof value !== 'string' && typeof value !== 'number') {
        return null;
    }

    const normalized = String(value).trim();
    if (!/^\d+$/.test(normalized)) {
        return null;
    }

    const parsed = Number(normalized);
    return Number.isSafeInteger(parsed) && parsed >= 1 && parsed <= 90 ? parsed : null;
}

function getUserCollection(db, userId) {
    return db.prepare(`
        SELECT
            Collections.collection_id,
            Collections.level,
            Collections.status,
            Characters.character_id,
            Characters.name,
            Characters.element,
            Characters.rarity,
            Characters.weapon_type,
            Games.game_name
        FROM Collections
        INNER JOIN Characters
            ON Characters.character_id = Collections.character_id
        INNER JOIN Games
            ON Games.game_id = Characters.game_id
        WHERE Collections.user_id = ?
        ORDER BY Games.game_name, Characters.name
    `).all(userId);
}

function renderMyCollection(res, db, userId, { status = 200, error = null, success = null } = {}) {
    const collection = getUserCollection(db, userId);

    return res.status(status).render('my-collection', {
        collection,
        allowedStatuses: ALLOWED_STATUSES,
        error,
        success
    });
}

function redirectToCollection(req, res, message) {
    req.session.collectionFeedback = message;
    req.session.save((error) => {
        if (error) {
            console.error('Session save error:', error);
        }
        return res.redirect(303, '/characters/my-collection');
    });
}

// General character catalogue
router.get('/', (req, res) => {
    try {
        const db = getConnection();

        const characters = db.prepare(`
            SELECT
                Characters.character_id,
                Characters.name,
                Characters.element,
                Characters.rarity,
                Characters.weapon_type,
                Games.game_name
            FROM Characters
            INNER JOIN Games ON Games.game_id = Characters.game_id
            ORDER BY Games.game_name, Characters.name
        `).all();

        res.render('characters', { characters });
    } catch (error) {
        console.error('Characters page error:', error);
        res.status(500).send('Unable to load characters.');
    }
});

// User's personal collection
router.get('/my-collection', requireAuth, (req, res) => {
    const success = req.session.collectionFeedback || null;
    if (req.session.collectionFeedback) {
        delete req.session.collectionFeedback;
    }

    try {
        const db = getConnection();
        return renderMyCollection(res, db, req.session.user.id, { success });
    } catch (error) {
        console.error('My collection page error:', error);
        return res.status(500).send('Unable to load your collection.');
    }
});

// Add a character to the signed-in user's collection
router.post('/add', requireAuth, (req, res) => {
    const characterId = parsePositiveInt(req.body?.character_id);

    if (!characterId) {
        return res.status(400).send('Invalid character ID.');
    }

    try {
        const db = getConnection();

        const character = db.prepare(`
            SELECT character_id
            FROM Characters
            WHERE character_id = ?
        `).get(characterId);

        if (!character) {
            return res.status(404).send('Character not found.');
        }

        const result = db.prepare(`
            INSERT INTO Collections (user_id, character_id, level, status)
            VALUES (?, ?, 1, 'Not Started')
            ON CONFLICT (user_id, character_id) DO NOTHING
        `).run(req.session.user.id, characterId);

        const message = result.changes > 0
            ? 'Character added to your collection.'
            : 'That character is already in your collection.';

        return redirectToCollection(req, res, message);
    } catch (error) {
        console.error('Add to collection error:', error);
        return res.status(500).send('Unable to add character to your collection.');
    }
});

// Update level and status of a character in the signed-in user's collection
router.post('/my-collection/:id/update', requireAuth, (req, res) => {
    try {
        const db = getConnection();
        const collectionId = parsePositiveInt(req.params.id);

        if (!collectionId) {
            return renderMyCollection(res, db, req.session.user.id, {
                status: 400,
                error: 'Invalid collection ID.'
            });
        }

        const level = parseLevel(req.body?.level);
        if (level === null) {
            return renderMyCollection(res, db, req.session.user.id, {
                status: 400,
                error: 'Character level must be a whole number between 1 and 90.'
            });
        }

        const status = req.body?.status;
        if (typeof status !== 'string' || !ALLOWED_STATUSES.includes(status)) {
            return renderMyCollection(res, db, req.session.user.id, {
                status: 400,
                error: 'Invalid status value.'
            });
        }

        const result = db.prepare(`
            UPDATE Collections
            SET level = ?, status = ?
            WHERE collection_id = ? AND user_id = ?
        `).run(level, status, collectionId, req.session.user.id);

        if (result.changes === 0) {
            return renderMyCollection(res, db, req.session.user.id, {
                status: 404,
                error: 'Collection entry not found.'
            });
        }

        return redirectToCollection(req, res, 'Character updated.');
    } catch (error) {
        console.error('Update collection error:', error);
        return res.status(500).send('Unable to update character.');
    }
});

// Remove a character from the signed-in user's collection
router.post('/my-collection/:id/delete', requireAuth, (req, res) => {
    try {
        const db = getConnection();
        const collectionId = parsePositiveInt(req.params.id);

        if (!collectionId) {
            return renderMyCollection(res, db, req.session.user.id, {
                status: 400,
                error: 'Invalid collection ID.'
            });
        }

        const result = db.prepare(`
            DELETE FROM Collections
            WHERE collection_id = ? AND user_id = ?
        `).run(collectionId, req.session.user.id);

        if (result.changes === 0) {
            return renderMyCollection(res, db, req.session.user.id, {
                status: 404,
                error: 'Collection entry not found.'
            });
        }

        return redirectToCollection(req, res, 'Character removed from your collection.');
    } catch (error) {
        console.error('Delete collection error:', error);
        return res.status(500).send('Unable to remove character from your collection.');
    }
});

module.exports = router;
