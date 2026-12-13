const builds = require('../config/character-builds.json');
const fs = require('node:fs');
const path = require('node:path');

function withPicture(item) {
    const file = path.join(__dirname, '../public', item.image);
    return { ...item, image: fs.existsSync(file) ? item.image : null };
}

module.exports = function registerGuide(router, getConnection) {
    // Register last, after /my-collection and all other named paths.
    router.get('/:id', (req, res, next) => {
        if (!/^[1-9]\d*$/.test(req.params.id)) return next();
        const id = Number(req.params.id);
        if (!Number.isSafeInteger(id)) return res.status(400).send('Invalid ID.');
        const db = getConnection();
        const character = db.prepare(`
            SELECT c.character_id, c.name, c.element, c.rarity, c.weapon_type,
                   c.image_path, g.game_name
            FROM Characters c JOIN Games g ON c.game_id = g.game_id
            WHERE c.character_id = ?
        `).get(id);
        if (!character) return res.status(404).send('Character not found.');

        const guide = builds.find(b => b.name === character.name &&
            b.game === character.game_name && b.element === character.element);
        const user = req.session.user;
        const collected = !!user && !!db.prepare(
            'SELECT 1 FROM Collections WHERE user_id = ? AND character_id = ?'
        ).get(user.id, id);

        res.render('character-guide', {
            user, collected, character, guide,
            weapons: guide ? guide.weapons.map(withPicture) : [],
            teammates: guide ? guide.teammates.map(withPicture) : []
        });
    });
};
