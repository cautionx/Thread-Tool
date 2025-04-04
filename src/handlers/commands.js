const fs = require('fs');
const figures = require('figures'); // Import figures for fancy console output
const colors = require('@colors/colors'); // Ensure colors are available for styling console output
const config = require('../../config');

function loadCommands(client) {
    const commandsArray = [];
    const developerArray = [];

    // First, load non-folder commands (those directly in the /src/commands directory)
    const commandFiles = fs.readdirSync('./src/commands').filter(file => file.endsWith('.js'));
    for (const file of commandFiles) {
        const commandFile = require(`../commands/${file}`);
        client.commands.set(commandFile.data.name, commandFile);

        if (commandFile.devMode) {
            developerArray.push(commandFile.data.toJSON());
            console.log(`${figures.pointer}${figures.pointer} /${file.split('.')[0]} `.brightGreen + `(Dev Mode)`.blue);
        } else {
            commandsArray.push(commandFile.data.toJSON());
            console.log(`${figures.pointer}${figures.pointer} /${file.split('.')[0]}`.brightGreen);
        }
    }

    // Next, load folder-based commands (those organized in subfolders)
    const commandsFolders = fs.readdirSync('./src/commands').filter(folder => fs.lstatSync(`./src/commands/${folder}`).isDirectory());
    for (const folder of commandsFolders) {
        const commandFiles = fs.readdirSync(`./src/commands/${folder}`).filter(file => file.endsWith('.js'));

        for (const file of commandFiles) {
            const commandFile = require(`../commands/${folder}/${file}`);
            client.commands.set(commandFile.data.name, Object.assign(commandFile, { folder }));

            if (commandFile.devMode) {
                developerArray.push(commandFile.data.toJSON());
                console.log(`${figures.pointer}${figures.pointer} /${file.split('.')[0]} `.brightGreen + `(Dev Mode)`.blue);
            } else {
                commandsArray.push(commandFile.data.toJSON());
                console.log(`${figures.pointer}${figures.pointer} /${file.split('.')[0]}`.brightGreen);
            }
        }
    }

    // Register global commands
    client.application.commands.set(commandsArray);

    // Register developer commands for the guild specified in the command file
    const developerGuild = client.guilds.cache.get(config.devguild);
    if (developerGuild && developerArray.length > 0) {
        developerArray.forEach(command => {
            command.guild_id = config.devguild; // Set guild_id for dev-only commands
        });

        // Register developer commands specifically for the guild
        developerGuild.commands.set(developerArray);
        //console.log(`${figures.pointer} Developer commands registered for dev guild: ${developerGuild.name}`.cyan);
    } else if (developerArray.length > 0) {
        //console.error(`Developer guild not found or no developer commands were provided.`);
    }
}

module.exports = { loadCommands };
