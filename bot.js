const { Client, GatewayIntentBits, Collection } = require('discord.js');
const { initializeBot } = require('./src/events/client/clientReady');
const config = require('./config');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ],
});

// setting up collections for commands, buttons, select menus, modals, and cooldowns
client.commands = new Collection();
client.buttons = new Collection();
client.selectMenus = new Collection();
client.modals = new Collection();
client.cooldowns = new Collection();

client.login(config.token).then(() => {
    initializeBot(client);
});
