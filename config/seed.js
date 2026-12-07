const { getConnection } = require('./database');

function escapeSql(value) {
    return value.replace(/'/g, "''");
}

async function seedDatabase() {
    let connection;

    try {
        connection = await getConnection();

        const games = [
            {
                name: 'Genshin Impact',
                description: 'An open-world action RPG developed by HoYoverse.'
            },
            {
                name: 'Wuthering Waves',
                description: 'An open-world action RPG developed by Kuro Games.'
            }
        ];

        for (const game of games) {
            const name = escapeSql(game.name);
            const description = escapeSql(game.description);

            const existing = await connection.query(
                `SELECT game_id FROM Games WHERE game_name = '${name}'`
            );

            if (existing.length === 0) {
                await connection.query(
                    `INSERT INTO Games (game_name, description)
                     VALUES ('${name}', '${description}')`
                );

                console.log(`Added: ${game.name}`);
            } else {
                console.log(`Already exists: ${game.name}`);
            }
        }

        console.log('Database seeding completed!');

    } catch (error) {
        console.error('Seeding failed:', error);
    } finally {
        if (connection) {
            await connection.close();
        }
    }
}

seedDatabase();

