const { getConnection } = require('./database');

function escapeSql(value) {
    return String(value).replace(/'/g, "''");
}

async function seedCharacters() {
    let connection;

    try {
        connection = await getConnection();

        const characters = [
            // Genshin Impact
            {
                game: 'Genshin Impact',
                name: 'Amber',
                element: 'Pyro',
                rarity: 4,
                weapon: 'Bow'
            },
            {
                game: 'Genshin Impact',
                name: 'Kaeya',
                element: 'Cryo',
                rarity: 4,
                weapon: 'Sword'
            },
            {
                game: 'Genshin Impact',
                name: 'Lisa',
                element: 'Electro',
                rarity: 4,
                weapon: 'Catalyst'
            },
            {
                game: 'Genshin Impact',
                name: 'Traveler',
                element: 'Anemo',
                rarity: 5,
                weapon: 'Sword'
            },

            // Wuthering Waves
            {
                game: 'Wuthering Waves',
                name: 'Rover',
                element: 'Spectro',
                rarity: 5,
                weapon: 'Sword'
            },
            {
                game: 'Wuthering Waves',
                name: 'Yangyang',
                element: 'Aero',
                rarity: 4,
                weapon: 'Sword'
            },
            {
                game: 'Wuthering Waves',
                name: 'Chixia',
                element: 'Fusion',
                rarity: 4,
                weapon: 'Pistols'
            },
            {
                game: 'Wuthering Waves',
                name: 'Baizhi',
                element: 'Glacio',
                rarity: 4,
                weapon: 'Rectifier'
            }
        ];

        for (const character of characters) {
            const gameName = escapeSql(character.game);
            const characterName = escapeSql(character.name);

            const games = await connection.query(
                `SELECT game_id FROM Games WHERE game_name = '${gameName}'`
            );

            if (games.length === 0) {
                console.log(`Game not found: ${character.game}`);
                continue;
            }

            const gameId = games[0].game_id;

            const existing = await connection.query(
                `SELECT character_id FROM Characters
                 WHERE game_id = ${gameId}
                 AND name = '${characterName}'`
            );

            if (existing.length > 0) {
                console.log(`Already exists: ${character.name}`);
                continue;
            }

            await connection.query(
                `INSERT INTO Characters
                (game_id, name, element, rarity, weapon_type)
                VALUES (
                    ${gameId},
                    '${characterName}',
                    '${escapeSql(character.element)}',
                    ${character.rarity},
                    '${escapeSql(character.weapon)}'
                )`
            );

            console.log(`Added: ${character.name} (${character.game})`);
        }

        console.log('\nCharacter seeding completed!');

    } catch (error) {
        console.error('Character seeding failed:', error);
    } finally {
        if (connection) {
            await connection.close();
        }
    }
}

seedCharacters();
