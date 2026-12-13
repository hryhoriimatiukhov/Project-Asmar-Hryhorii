const { getConnection } = require('./database');
const fs = require('fs');
const path = require('path');

const db = getConnection();

const images = {
    Amber: 'amber.png',
    Kaeya: 'Kaeya.png',
    Lisa: 'lisa.png',
    Traveler: 'traveler.png',
    Rover: 'rover.png',
    Yangyang: 'Yangyang.png',
    Chixia: 'chixia.png',
    Baizhi: 'Baizhi.png'
};

const update = db.prepare(`
    UPDATE Characters
    SET image_path = ?
    WHERE name = ?
`);

for (const [name, file] of Object.entries(images)) {
    const filePath = path.join(
        __dirname,
        '../public/images/catalogue',
        file
    );

    if (fs.existsSync(filePath)) {
        const result = update.run(
            '/images/catalogue/' + file,
            name
        );

        console.log(`${name}: ${result.changes} updated`);
    } else {
        console.log(`${name}: Image not found`);
    }
}

console.log('Image update completed.');