const express = require('express');
const { getConnection } = require('../config/database');
const { requireAdmin } = require('../middleware/admin');

const router = express.Router();

router.use(requireAdmin);

// Admin dashboard
router.get('/', (req, res) => {
    try {
        const db = getConnection();

        const stats = {
            users: db.prepare(
                'SELECT COUNT(*) AS total FROM Users'
            ).get().total,

            characters: db.prepare(
                'SELECT COUNT(*) AS total FROM Characters'
            ).get().total,

            games: db.prepare(
                'SELECT COUNT(*) AS total FROM Games'
            ).get().total,

            collections: db.prepare(
                'SELECT COUNT(*) AS total FROM Collections'
            ).get().total
        };

        const characters = db.prepare(`
            SELECT Characters.*, Games.game_name
            FROM Characters
            JOIN Games
                ON Characters.game_id = Games.game_id
            ORDER BY Games.game_name, Characters.name
        `).all();

        const users = db.prepare(`
            SELECT user_id, username, email, role
            FROM Users
            ORDER BY user_id
        `).all();

        const games = db.prepare(`
            SELECT *
            FROM Games
            ORDER BY game_name
        `).all();

        res.render('admin', {
            stats,
            characters,
            users,
            games
        });

    } catch (error) {
        console.error('Admin dashboard error:', error);
        res.status(500).send('Could not load admin panel.');
    }
});
// Validate character data
function validateCharacter(body) {
    const { game_id, name, element, rarity, weapon_type, image_path } = body;

    const gameId = Number(game_id);
    const characterRarity = Number(rarity);

    if (
        !Number.isSafeInteger(gameId) ||
        gameId < 1 ||
        typeof name !== 'string' ||
        !name.trim() ||
        typeof element !== 'string' ||
        !element.trim() ||
        ![4, 5].includes(characterRarity) ||
        typeof weapon_type !== 'string' ||
        !weapon_type.trim()
    ) {
        return null;
    }

    const image = typeof image_path === 'string'
        ? image_path.trim()
        : '';

    if (image && !/^\/images\/[\w./ -]+\.(png|jpg|jpeg|webp|avif)$/i.test(image)) {
        return null;
    }

    if (image.includes('..')) {
        return null;
    }

    return [
        gameId,
        name.trim(),
        element.trim(),
        characterRarity,
        weapon_type.trim(),
        image || null
    ];
}

// Add character
router.post('/characters/add', (req, res) => {
    try {
        const db = getConnection();
        const data = validateCharacter(req.body || {});

        if (!data) {
            return res.status(400).send('Invalid character data.');
        }

        db.prepare(`
            INSERT INTO Characters
            (game_id, name, element, rarity, weapon_type, image_path)
            VALUES (?, ?, ?, ?, ?, ?)
        `).run(...data);

        return res.redirect(303, '/admin');

    } catch (error) {
        console.error('Add character error:', error);

        if (error.code?.startsWith('SQLITE_CONSTRAINT')) {
            return res.status(409).send(
                'Character already exists or game is invalid.'
            );
        }

        return res.status(500).send('Could not add character.');
    }
});

// Update character
router.post('/characters/:id/update', (req, res) => {
    try {
        const db = getConnection();
        const id = Number(req.params.id);
        const data = validateCharacter(req.body || {});

        if (!Number.isSafeInteger(id) || id < 1 || !data) {
            return res.status(400).send('Invalid character data.');
        }

        const result = db.prepare(`
            UPDATE Characters
            SET game_id = ?,
                name = ?,
                element = ?,
                rarity = ?,
                weapon_type = ?,
                image_path = ?
            WHERE character_id = ?
        `).run(...data, id);

        if (result.changes === 0) {
            return res.status(404).send('Character not found.');
        }

        return res.redirect(303, '/admin');

    } catch (error) {
        console.error('Update character error:', error);

        if (error.code?.startsWith('SQLITE_CONSTRAINT')) {
            return res.status(409).send(
                'Character already exists or game is invalid.'
            );
        }

        return res.status(500).send('Could not update character.');
    }
});

// Delete character
router.post('/characters/:id/delete', (req, res) => {
    try {
        const db = getConnection();
        const id = Number(req.params.id);

        if (!Number.isSafeInteger(id) || id < 1) {
            return res.status(400).send('Invalid character ID.');
        }

        const result = db.prepare(`
            DELETE FROM Characters
            WHERE character_id = ?
        `).run(id);

        if (result.changes === 0) {
            return res.status(404).send('Character not found.');
        }

        return res.redirect(303, '/admin');

    } catch (error) {
        console.error('Delete character error:', error);
        return res.status(500).send('Could not delete character.');
    }
});
module.exports = router;