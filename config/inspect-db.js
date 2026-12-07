const odbc = require('odbc');
const path = require('path');

async function inspectDatabase() {
    let connection;

    try {
        const databasePath = path.resolve(
            __dirname,
            '../database/Database5.accdb'
        );

        const connectionString =
            `Driver={Microsoft Access Driver (*.mdb, *.accdb)};DBQ=${databasePath};`;

        connection = await odbc.connect(connectionString);

        console.log('\n=== DATABASE INSPECTION ===');

        const tables = ['Users', 'Games', 'Characters', 'Collections'];

        for (const table of tables) {
            console.log(`\n--- ${table} ---`);

            const columns = await connection.columns(null, null, table, null);

            for (const column of columns) {
                console.log(
                    `${column.COLUMN_NAME} | ${column.TYPE_NAME} | Nullable: ${column.NULLABLE}`
                );
            }

            const records = await connection.query(
                `SELECT COUNT(*) AS total FROM [${table}]`
            );

            console.log('Total records:', records[0].total);
        }

        console.log('\n=== INSPECTION COMPLETED ===');

    } catch (error) {
        console.error('Inspection error:', error);
    } finally {
        if (connection) {
            await connection.close();
        }
    }
}

inspectDatabase();
