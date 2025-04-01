const { ButtonInteraction, MessageFlags, ThreadAutoArchiveDuration } = require('discord.js');
const ThreadSettings = require('../../schemas/threads/settings');

module.exports = {
    name: 'interactionCreate',
    async execute(interaction) {
        // Ensure the interaction is a button
        if (!interaction.isButton()) return;

        const { guild, member, customId, channel } = interaction;
        //console.log(`Interaction received: customId = ${customId}`);

        // Get thread settings from the database
        const threadSettings = await ThreadSettings.findOne({ guildId: guild.id });

        if (!threadSettings) {
            //console.log('Thread settings not found.');
            return interaction.reply({ content: 'Thread settings not found.', flags: MessageFlags.Ephemeral });
        }

        // Check if the user is the thread owner or has the right permissions
        const userIsOwner = member.id === channel.ownerId;
        const userHasPermission = threadSettings.allowedRoles.some(roleId => member.roles.cache.has(roleId));

        //console.log(`User isOwner: ${userIsOwner}, userHasPermission: ${userHasPermission}`);

        // Handle different button actions
        switch (customId) {
            case 'unlock_thread':
                if (userIsOwner || userHasPermission) {
                    await channel.setLocked(false);
                    return interaction.reply({ content: '**Action**\n> Thread unlocked!', flags: MessageFlags.Ephemeral });
                }
                return interaction.reply({ content: 'You do not have permission to unlock this thread.', flags: MessageFlags.Ephemeral });

            case 'lock_thread':
                if (userIsOwner || userHasPermission) {
                    await channel.setLocked(true);
                    return interaction.reply({ content: '**Action**\n> Thread locked!\n\n:warning: *You will notice all buttons have been **disabled**, to use them again unlock the thread manually or use the built-in commands.*', flags: MessageFlags.Ephemeral });
                }
                return interaction.reply({ content: 'You do not have permission to lock this thread.', flags: MessageFlags.Ephemeral });

            case 'archive_thread':
                if (userIsOwner || userHasPermission) {
                    await channel.setAutoArchiveDuration(ThreadAutoArchiveDuration.OneWeek);
                    return interaction.reply({ content: '**Action**\n> Thread archived!', flags: MessageFlags.Ephemeral });
                }
                return interaction.reply({ content: 'You do not have permission to archive this thread.', flags: MessageFlags.Ephemeral });

            case 'close_thread':
                if (userIsOwner || userHasPermission) {
                    // Wait for 4 seconds before deleting the thread
                    setTimeout(async () => {
                        try {
                            await channel.delete();
                            //console.log('Thread closed after 4 seconds.');
                        } catch (error) {
                            //console.error('Error deleting the thread:', error);
                        }
                    }, 4000);

                    return interaction.reply({ content: '**Action**\n> Thread will be closed in 4 seconds...', flags: MessageFlags.Ephemeral });
                }
                return interaction.reply({ content: 'You do not have permission to close this thread.', flags: MessageFlags.Ephemeral });

            default:
                return interaction.reply({ content: '**Action**\n> Unknown action.', flags: MessageFlags.Ephemeral });
        }
    }
};
