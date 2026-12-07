const express = require('express');
const router = express.Router();
const { getConnection } = require('../config/database');
console.log('CHARACTER ROUTES LOADED');

// General character catalogue
router.get('/', async (req, res) => {
    try {
        const connection = await getConnection();

        const characters = await connection.query(`
            SELECT
                Characters.character_id,
                Characters.name,
                Characters.element,
                Characters.rarity,
                Characters.weapon_type,
                Games.game_name
            FROM Games
            INNER JOIN Characters
            ON Games.game_id = Characters.game_id
            ORDER BY Games.game_name, Characters.name
        `);

        res.render('characters', { characters });

    } catch (error) {
        console.error('Characters page error:', error);
        res.status(500).send('Unable to load characters');
    }
});

// User's personal collection
router.get('/my-collection', async (req, res) => {
    if (!req.session.user) {
        return res.redirect('/auth/login');
    }

    try {
        const connection = await getConnection();

        const collection = await connection.query(`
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
            FROM (Collections
            INNER JOIN Characters
                ON Collections.character_id = Characters.character_id)
            INNER JOIN Games
                ON Characters.game_id = Games.game_id
            WHERE Collections.user_id = ${Number(req.session.user.id)}
            ORDER BY Games.game_name, Characters.name
        `);

        res.render('my-collection', { collection });

    } catch (error) {
        console.error('My collection page error:', error);
        res.status(500).send('Unable to load your collection');
    }
});

// Add character to user's collection
router.post('/add', async (req, res) => {
    if (!req.session.user) {
        return res.redirect('/auth/login');
    }

    try {
        const characterId = Number(req.body.character_id);
        const userId = Number(req.session.user.id);

        if (!Number.isInteger(characterId) || characterId <= 0) {
            return res.status(400).send('Invalid character ID');
        }

        const connection = await getConnection();

        // Check if character exists in the catalogue
        const character = await connection.query(`
            SELECT character_id
            FROM Characters
            WHERE character_id = ${characterId}
        `);

        if (character.length === 0) {
            return res.status(404).send('Character not found');
        }

        // Prevent duplicate characters in the user's collection
        const existing = await connection.query(`
            SELECT collection_id
            FROM Collections
            WHERE user_id = ${userId}
            AND character_id = ${characterId}
        `);

        if (existing.length === 0) {
            await connection.query(`
                INSERT INTO Collections
                    (user_id, character_id, level, status)
                VALUES
                    (${userId}, ${characterId}, 1, 'Not Started')
            `);
        }

        res.redirect('/characters/my-collection');

    } catch (error) {
        console.error('Add to collection error:', error);
        res.status(500).send('Unable to add character to collection');
    }
});

module.exports = router;


