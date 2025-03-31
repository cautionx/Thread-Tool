const fs = require('fs');
const path = require('path');
const figures = require('figures'); // Import figures
const colors = require('@colors/colors'); // Ensure colors are available

function loadUtils() {
    const utilsPath = path.join(__dirname, '../utils');
    const utilFiles = fs.readdirSync(utilsPath).filter(file => file.endsWith('.js'));

    for (const file of utilFiles) {
        const utilName = file.split('.')[0];

        // Log each loaded utility with a tick figure
        console.log(`${figures.pointer}${figures.pointer} ${utilName}`.brightGreen);
    }
}

module.exports = { loadUtils };
