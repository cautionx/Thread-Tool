const { WebhookClient, Events } = require('discord.js');
const config = require('../../../config');

const webhook = config.app.add;
const webhookClient = new WebhookClient({ url: webhook });

module.exports = {
    name: Events.GuildCreate,
    async execute(guild) {
        try {
            await webhookClient.send({
                content: `**Ticket Kit has been added to a new server!**\n> Server: \`${guild.name}\`\n> ID: \`${guild.id}\`\n> Members: \`${guild.memberCount}\``,
            });
            } catch (error) {
        }
    },
};