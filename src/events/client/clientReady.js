// Required modules
const { ActivityType, Collection } = require('discord.js');
const { connect, mongoose } = require('mongoose');
require('@colors/colors');
const config = require('../../../config');

// Handlers
const { loadEvents } = require('../../handlers/events');
const { loadCommands } = require('../../handlers/commands');
const { loadSchemas } = require('../../handlers/schemas');
const { loadUtils } = require('../../handlers/utils');
const { loadPrefixCommands } = require('../../handlers/prefix'); 
const figures = require('figures');

// Array of statuses
const statuses = [
    { activities: [{ name: ``, type: ActivityType.Playing }], status: 'online' },
];

let currentStatusIndex = 0;

// function to rotate statuses
function rotateStatus(client) {
    const status = statuses[currentStatusIndex];
    client.user.setPresence(status);
    currentStatusIndex = (currentStatusIndex + 1) % statuses.length;
}

async function logBotStatus(client, message, delay = 3000) {
    // add a delay before sending the log message
    await new Promise(resolve => setTimeout(resolve, delay));

    const logChannelId = config.statuslog; 
    const logChannel = client.channels.cache.get(logChannelId);
    if (logChannel) {
        try {
            await logChannel.send(message);
        } catch (error) {
            console.error('Error sending log message:', error);
        }
    } else {
        //console.log('Log channel not found. Unable to send log message.');
    }
}

// function to initialize the bot
async function initializeBot(client) {
    console.clear();

    // dynamically import ora and figures
    const ora = (await import('ora')).default;

    // initialize collections
    client.prefixCommands = new Collection(); // Initialize prefix-based commands collection

    // logging in with a spinner
    const loginSpinner = ora({
        text: `Logging in${figures.ellipsis}`.cyan,
        spinner: 'dots',
    }).start();

    try {
        await client.login(config.token);
        loginSpinner.succeed(`Logged in as: ${client.user.tag}`.brightGreen);

        // log bot startup with a delay
        await logBotStatus(client, `✅ **${client.user.tag}** has started and is online.`);

    } catch (error) {
        loginSpinner.fail('Failed to log in.'.red);
        console.error(error);

        // log bot failed login with a delay
        await logBotStatus(client, `❌ **${client.user.tag}** failed to start due to an error: \n\`\`\`${error.message}\`\`\``);
        return;
    }

    // handle bot shutdown
    process.on('SIGINT', async () => {
        await logBotStatus(client, `⚠️ **${client.user.tag}** is shutting down.`);
        process.exit();
    });

    process.on('unhandledRejection', async (error) => {
        //console.error('Unhandled promise rejection:', error);

        // Log bot crash with a delay
        await logBotStatus(client, `❌ **${client.user.tag}** encountered a critical error and crashed: \n\`\`\`${error.message}\`\`\``);
        process.exit(1);
    });

    // start rotating statuses every 9 seconds
    setInterval(() => rotateStatus(client), 60000);

    // mongoDB connection
    const dbSpinner = ora({
        text: `Connecting to the database${figures.ellipsis}`.yellow,
        spinner: 'dots',
    }).start();

    try {
        mongoose.set('strictQuery', true);
        await connect(config.database, {});
        dbSpinner.succeed('Connection established to the database.'.brightGreen);
    } catch (error) {
        dbSpinner.fail('Failed to connect to the database.'.red);
        console.error(error);

        // log database connection failure with a delay
        await logBotStatus(client, `❌ Bot **${client.user.tag}** failed to connect to the database: \n\`\`\`${error.message}\`\`\``);
        return;
    }

    // load events, schemas, utils, and commands
    ora(`Loading events${figures.ellipsis}`.yellow).warn();
    loadEvents(client);

    ora(`Loading schemas${figures.ellipsis}`.yellow).warn();
    loadSchemas(client);

    ora(`Loading utils${figures.ellipsis}`.yellow).warn();
    loadUtils(client);

    ora(`Loading slash commands${figures.ellipsis}`.yellow).warn();
    loadCommands(client);

    ora(`Loading prefix commands${figures.ellipsis}`.yellow).warn();
    loadPrefixCommands(client); 
}

module.exports = { initializeBot };
