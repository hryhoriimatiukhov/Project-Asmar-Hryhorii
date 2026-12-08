const { getConnection } = require('./database');

function seedCharacters(db) {
    const characters = [
        ['Genshin Impact', 'Amber', 'Pyro', 4, 'Bow'],
        ['Genshin Impact', 'Kaeya', 'Cryo', 4, 'Sword'],
        ['Genshin Impact', 'Lisa', 'Electro', 4, 'Catalyst'],
        ['Genshin Impact', 'Traveler', 'Anemo', 5, 'Sword'],
        ['Wuthering Waves', 'Rover', 'Spectro', 5, 'Sword'],
        ['Wuthering Waves', 'Yangyang', 'Aero', 4, 'Sword'],
        ['Wuthering Waves', 'Chixia', 'Fusion', 4, 'Pistols'],
        ['Wuthering Waves', 'Baizhi', 'Glacio', 4, 'Rectifier']
    ];

    const findGame = db.prepare('SELECT game_id FROM Games WHERE game_name = ?');
    const insert = db.prepare(`
        INSERT INTO Characters (game_id, name, element, rarity, weapon_type)
        VALUES (?, ?, ?, ?, ?)
        ON CONFLICT (game_id, name) DO NOTHING
    `);

    let added = 0;
    for (const [gameName, name, element, rarity, weapon] of characters) {
        const game = findGame.get(gameName);
        if (!game) {
            throw new Error('Game missing: ' + gameName + '. Run config/seed.js first.');
        }

        added += insert.run(game.game_id, name, element, rarity, weapon).changes;
    }
    return added;
}

if (require.main === module) {
    const db = getConnection();
    try {
        db.exec('BEGIN IMMEDIATE');
        const added = seedCharacters(db);
        db.exec('COMMIT');

        const { total } = db.prepare('SELECT COUNT(*) AS total FROM Characters').get();
        console.log('Characters added:', added);
        console.log('Characters in database:', total);
    } finally {
        db.close();
    }
}

module.exports = { seedCharacters };
