const odbc = require('odbc');
const path = require('path');

const databasePath = path.resolve(
    __dirname,
    '../database/Database5.accdb'
);

const connectionString =
    `Driver={Microsoft Access Driver (*.mdb, *.accdb)};DBQ=${databasePath};`;

let connection;

async function getConnection() {
    if (!connection) {
        connection = await odbc.connect(connectionString);
        console.log('Connected to Microsoft Access');
    }

    return connection;
}

module.exports = { getConnection };
