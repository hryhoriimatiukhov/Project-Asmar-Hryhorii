const { getConnection } = require('./database');

function seedGames(db) {
    const games = [
        ['Genshin Impact', 'An open-world action RPG developed by HoYoverse.'],
        ['Wuthering Waves', 'An open-world action RPG developed by Kuro Games.']
    ];

    const insert = db.prepare(`
        INSERT INTO Games (game_name, description)
        VALUES (?, ?)
        ON CONFLICT (game_name) DO NOTHING
    `);

    let added = 0;
    for (const [name, description] of games) {
        added += insert.run(name, description).changes;
    }
    return added;
}

if (require.main === module) {
    const db = getConnection();
    try {
        console.log('Games added:', seedGames(db));
        const { total } = db.prepare('SELECT COUNT(*) AS total FROM Games').get();
        console.log('Games in database:', total);
    } finally {
        db.close();
    }
}

module.exports = { seedGames };
