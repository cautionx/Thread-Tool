const { ModalSubmitInteraction, MessageFlags } = require('discord.js');
const ThreadSettings = require('../../schemas/threads/settings');
const UserThreads = require('../../schemas/threads/user');

module.exports = {
    name: 'interactionCreate',
    async execute(interaction) {
        if (!interaction.isModalSubmit()) return;
        if (interaction.customId !== 'rename_thread_modal') return;

        const { guild, member, channel } = interaction;

        const threadSettings = await ThreadSettings.findOne({ guildId: guild.id });
        if (!threadSettings) {
            return interaction.reply({ content: '**Settings Not Found**\n> Thread settings not found.', flags: MessageFlags.Ephemeral });
        }

        const threadData = await UserThreads.findOne({ threadId: channel.id, guildId: guild.id });
        const userIsOwner = threadData ? member.id === threadData.userId : false;
        const userHasPermission = threadSettings.allowedRoles.some(roleId => member.roles.cache.has(roleId));

        if (!userIsOwner && !userHasPermission) {
            return interaction.reply({ content: '**No Permission**\n> Only thread creator or allowed roles can rename.', flags: MessageFlags.Ephemeral });
        }

        const newName = interaction.fields.getTextInputValue('thread_name');
        await channel.setName(newName, 'Renamed via button');
        return interaction.reply({ content: `**Action**\n> Thread renamed to "${newName}"!`, flags: MessageFlags.Ephemeral });
    }
};