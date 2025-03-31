const { Events, MessageFlags } = require('discord.js');
const cooldownManager = require('../../utils/slashCooldown');
const moment = require('moment-timezone');

module.exports = {
    name: Events.InteractionCreate,
    async execute(interaction, client) {
        if (!interaction.isCommand()) return;

        const command = client.commands.get(interaction.commandName);
        if (!command) return;

        if (command.cooldown) {
            const userId = interaction.user.id;
            const remainingTime = cooldownManager.checkCooldown(command.data.name, userId, command.cooldown);

            if (remainingTime) {
                return interaction.reply({ 
                    content: `:warning: You're going too fast, please wait...`,
                    flags: MessageFlags.Ephemeral 
                });
            }
        }

        try {
            await command.execute(interaction, client);
        } catch (error) {
            console.error(error);
            await interaction.reply({
                content: `**Error**\n> Something went wrong...\n\`\`\`${error.message}\`\`\``, 
                flags: MessageFlags.Ephemeral
            });
        }
    },
};
