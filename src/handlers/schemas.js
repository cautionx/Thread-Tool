const fs = require('fs');
const path = require('path');
const figures = require('figures'); // Import figures for logging
const colors = require('@colors/colors'); // Ensure colors are available

function loadSchemas() {
    const schemasArray = [];

    const schemasFolder = fs.readdirSync('./src/schemas');
    for (const folder of schemasFolder) {
        // Construct the path for each folder
        const folderPath = path.join('./src/schemas', folder);
        const stat = fs.lstatSync(folderPath);

        // If it's a directory, read the schema files
        if (stat.isDirectory()) {
            const schemaFiles = fs
                .readdirSync(folderPath)
                .filter((file) => file.endsWith('.js'));
            for (const file of schemaFiles) {
                const schemaFile = require(`../schemas/${folder}/${file}`);
                schemasArray.push(schemaFile); // Store schemas for further use if needed

                // Log each loaded schema with a tick figure
                console.log(`${figures.pointer}${figures.pointer} ${file.split('.')[0]}`.brightGreen);
            }
        }
    }
    
    return schemasArray; // Return the loaded schemas if needed later
}

module.exports = { loadSchemas };
