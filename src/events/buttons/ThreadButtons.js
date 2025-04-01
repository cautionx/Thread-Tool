const { ButtonInteraction, MessageFlags, ThreadAutoArchiveDuration } = require('discord.js');
const ThreadSettings = require('../../schemas/threads/settings');

module.exports = {
    name: 'interactionCreate',
    async execute(interaction) {
        // Ensure the interaction is a button
        if (!interaction.isButton()) return;

        const { guild, member, customId, channel } = interaction;

        // Define the thread-specific buttons we want to handle
        const threadButtons = ['unlock_thread', 'lock_thread', 'archive_thread', 'close_thread'];

        // If the button isn’t one of ours, exit early to let other handlers process it
        if (!threadButtons.includes(customId)) return;

        // Get thread settings from the database
        const threadSettings = await ThreadSettings.findOne({ guildId: guild.id });

        if (!threadSettings) {
            return interaction.reply({
                content: '**Settings Not Found**\n> Thread settings not found for this server.',
                flags: MessageFlags.Ephemeral
            });
        }

        // Check if the user is the thread owner or has an allowed role
        const userIsOwner = member.id === channel.ownerId;
        const userHasPermission = threadSettings.allowedRoles.some(roleId => member.roles.cache.has(roleId));

        // Handle button permissions
        if (customId === 'close_thread') {
            // Only thread owner or allowed roles can close
            if (!userIsOwner && !userHasPermission) {
                return interaction.reply({
                    content: '**Unauthorized**\n> Only the thread creator or allowed roles can close this thread.',
                    flags: MessageFlags.Ephemeral
                });
            }
        } else {
            // Other thread buttons require allowed roles or thread owner
            if (!userHasPermission) {
                return interaction.reply({
                    content: '**No Permission**\n> You do not have permission to use this button.',
                    flags: MessageFlags.Ephemeral
                });
            }
        }

        // Handle different button actions
        switch (customId) {
            case 'unlock_thread':
                await channel.setLocked(false);
                return interaction.reply({
                    content: '**Action**\n> Thread unlocked!',
                    flags: MessageFlags.Ephemeral
                });

            case 'lock_thread':
                await channel.setLocked(true);
                return interaction.reply({
                    content: '**Action**\n> Thread locked!\n\n:warning: *You will notice all buttons have been **disabled**, to use them again unlock the thread manually or use the built-in commands.*',
                    flags: MessageFlags.Ephemeral
                });

            case 'archive_thread':
                await channel.setAutoArchiveDuration(ThreadAutoArchiveDuration.OneWeek);
                return interaction.reply({
                    content: '**Action**\n> Thread archived!',
                    flags: MessageFlags.Ephemeral
                });

            case 'close_thread':
                setTimeout(async () => {
                    try {
                        await channel.delete();
                    } catch (error) {
                        // Log error silently or handle as needed
                    }
                }, 4000);
                return interaction.reply({
                    content: '**Action**\n> Thread will be closed in 4 seconds...',
                    flags: MessageFlags.Ephemeral
                });
        }
    }
};