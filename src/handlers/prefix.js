const fs = require('fs');
const figures = require('figures');
const colors = require('@colors/colors');
const config = require('../../config')

function loadPrefixCommands(client) {
    const commandsArray = [];

    // Read the prefixCommands folder
    const commandsFolder = fs.readdirSync('./src/pcommands');
    for (const folder of commandsFolder) {
        const commandFiles = fs
            .readdirSync(`./src/pcommands/${folder}`)
            .filter((file) => file.endsWith('.js'));

        for (const file of commandFiles) {
            const commandFile = require(`../pcommands/${folder}/${file}`);
            client.prefixCommands.set(commandFile.name, Object.assign(commandFile, { folder }));
            commandsArray.push(commandFile.name);

            console.log(`${figures.pointer}${figures.pointer} ${config.prefix}${commandFile.name}`.brightGreen);
        }
    }
}

module.exports = { loadPrefixCommands };
