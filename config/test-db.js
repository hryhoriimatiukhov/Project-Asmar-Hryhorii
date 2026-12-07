const odbc = require('odbc');
const path = require('path');

async function testConnection() {
    try {
        const databasePath = path.resolve(
            __dirname,
            '../database/Database5.accdb'
        );

        const connectionString =
            `Driver={Microsoft Access Driver (*.mdb, *.accdb)};DBQ=${databasePath};`;

        const connection = await odbc.connect(connectionString);

        console.log('Successfully connected to Microsoft Access!');

        const result = await connection.query(
            'SELECT TOP 5 * FROM Users'
        );

        console.log('Users table query successful!');
        console.log(result);

        await connection.close();
    } catch (error) {
        console.error('Database connection failed:');
        console.error(error);
    }
}

testConnection();