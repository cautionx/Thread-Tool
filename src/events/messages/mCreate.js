const { Events } = require('discord.js');
const { prefix } = require('../../../config');
const pcooldown = require('../../utils/prefixCooldown');

module.exports = {
    name: Events.MessageCreate,
    async execute(message, client) {
        if (message.author.bot) return;

        // Handle prefix-based commands
        if (message.content.startsWith(prefix)) {
            const args = message.content.slice(prefix.length).trim().split(/ +/);
            const commandName = args.shift().toLowerCase();

            const command = message.client.prefixCommands.get(commandName) ||
                            message.client.prefixCommands.find(cmd => cmd.aliases && cmd.aliases.includes(commandName));
            if (!command) return;

            // Check for cooldown
            if (command.pcooldown) {
                const cooldownResult = pcooldown.checkCooldown(commandName, message.author.id, command.pcooldown);
                if (cooldownResult) return; // Silently ignore the command if on cooldown
            }

            try {
                await command.execute(message, client, args);
            } catch (error) {
                console.error(error);
                await message.channel.send({
                    content: `Something went wrong...\n\`\`\`${error.message}\`\`\``,
                });
            }
        }
    },
};
