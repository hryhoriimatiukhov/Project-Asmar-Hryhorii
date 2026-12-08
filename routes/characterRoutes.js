const express = require('express');
const { getConnection } = require('../config/database');

const router = express.Router();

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
router.get('/my-collection', (req, res) => {
    if (!req.session.user) {
        return res.redirect('/auth/login');
    }

    try {
        const db = getConnection();

        const collection = db.prepare(`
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
        `).all(req.session.user.id);

        res.render('my-collection', { collection });
    } catch (error) {
        console.error('My collection page error:', error);
        res.status(500).send('Unable to load your collection.');
    }
});

// Add a character to the signed-in user's collection
router.post('/add', (req, res) => {
    if (!req.session.user) {
        return res.redirect('/auth/login');
    }

    const value = req.body?.character_id;
    const characterId = Number(value);

    if (
        (typeof value !== 'string' && typeof value !== 'number') ||
        !Number.isSafeInteger(characterId) ||
        characterId <= 0
    ) {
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

        db.prepare(`
            INSERT INTO Collections (user_id, character_id, level, status)
            VALUES (?, ?, 1, 'Not Started')
            ON CONFLICT (user_id, character_id) DO NOTHING
        `).run(req.session.user.id, characterId);

        res.redirect(303, '/characters/my-collection');
    } catch (error) {
        console.error('Add to collection error:', error);
        res.status(500).send('Unable to add character to your collection.');
    }
});

module.exports = router;