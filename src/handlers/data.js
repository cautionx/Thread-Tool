const fs = require('fs');
const path = require('path');
const figures = require('figures'); // Import figures
const colors = require('@colors/colors'); // Ensure colors are available

function loadData() {
    const datasPath = path.join(__dirname, '../data');
    const dataFiles = fs.readdirSync(datasPath).filter(file => file.endsWith('.js'));

    for (const file of dataFiles) {
        const dataName = file.split('.')[0];

        // Log each loaded dataity with a tick figure
        console.log(`${figures.pointer}${figures.pointer} ${dataName}`.brightGreen);
    }
}

module.exports = { loadData };
