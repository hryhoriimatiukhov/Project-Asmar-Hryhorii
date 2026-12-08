const { getConnection } = require('./database');

const db = getConnection();
const tables = ['Users', 'Games', 'Characters', 'Collections'];

try {
    for (const table of tables) {
        const columns = db.prepare(`
            SELECT name, type, pk
            FROM pragma_table_info(?)
            ORDER BY cid
        `).all(table);

        const { total } = db.prepare(
            'SELECT COUNT(*) AS total FROM ' + table
        ).get();

        console.log(`\n${table}: ${total} rows`);
        for (const column of columns) {
            const key = column.pk ? ' (primary key)' : '';
            console.log(`  ${column.name}: ${column.type}${key}`);
        }
    }
} finally {
    db.close();
}
