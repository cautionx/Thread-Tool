const { ButtonInteraction, MessageFlags, ThreadAutoArchiveDuration, ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder } = require('discord.js');
const ThreadSettings = require('../../schemas/threads/settings');
const UserThreads = require('../../schemas/threads/user');

module.exports = {
    name: 'interactionCreate',
    async execute(interaction) {
        // Ensure the interaction is a button
        if (!interaction.isButton()) return;

        const { guild, member, customId, channel } = interaction;

        // Define the thread-specific buttons we want to handle
        const threadButtons = [
            'unlock_thread',
            'lock_thread',
            'archive_thread',
            'close_thread',
            'rename_thread',   // New: Rename thread
            'pin_message',     // New: Pin last message
            'slowmode_thread', // New: Toggle slowmode
            'invite_thread'    // New: Generate invite
        ];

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

        // Fetch the thread creator from UserThreads instead of relying on channel.ownerId
        const threadData = await UserThreads.findOne({ threadId: channel.id, guildId: guild.id });
        const userIsOwner = threadData ? member.id === threadData.userId : false; // Check against actual user who triggered thread
        const userHasPermission = threadSettings.allowedRoles.some(roleId => member.roles.cache.has(roleId));

        // Handle button permissions
        if (customId === 'close_thread') {
            // Only thread owner (human creator) or allowed roles can close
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
                    content: '**Action**\n> Thread locked!\n\n:warning: *Buttons are disabled; unlock manually or use commands to regain access.*',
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
                    } catch {
                        // Silently fail
                    }
                }, 4000);
                return interaction.reply({
                    content: '**Action**\n> Thread will be closed in 4 seconds...',
                    flags: MessageFlags.Ephemeral
                });

            case 'rename_thread':
                const renameModal = new ModalBuilder()
                    .setCustomId('rename_thread_modal')
                    .setTitle('Rename Thread')
                    .addComponents(
                        new ActionRowBuilder().addComponents(
                            new TextInputBuilder()
                                .setCustomId('thread_name')
                                .setLabel('New Thread Name')
                                .setStyle(TextInputStyle.Short)
                                .setMaxLength(100)
                                .setRequired(true)
                        )
                    );
                await interaction.showModal(renameModal);
                return;

            case 'pin_message':
                const messages = await channel.messages.fetch({ limit: 10 });
                const lastUserMessage = messages.find(msg => !msg.author.bot && !msg.system);
                if (lastUserMessage) {
                    await lastUserMessage.pin();
                    return interaction.reply({
                        content: '**Action**\n> Pinned the last user message!',
                        flags: MessageFlags.Ephemeral
                    });
                } else {
                    return interaction.reply({
                        content: '**Action Failed**\n> No recent user messages found to pin.',
                        flags: MessageFlags.Ephemeral
                    });
                }

            case 'slowmode_thread':
                const currentRateLimit = channel.rateLimitPerUser || 0;
                if (currentRateLimit === 0) {
                    await channel.setRateLimitPerUser(15, 'Slowmode enabled via button');
                    return interaction.reply({
                        content: '**Action**\n> Slowmode set to 15 seconds!',
                        flags: MessageFlags.Ephemeral
                    });
                } else {
                    await channel.setRateLimitPerUser(0, 'Slowmode disabled via button');
                    return interaction.reply({
                        content: '**Action**\n> Slowmode disabled!',
                        flags: MessageFlags.Ephemeral
                    });
                }

            case 'invite_thread':
                if (channel.type === 'GUILD_PUBLIC_THREAD') {
                    const invite = await channel.createInvite({ maxAge: 86400, maxUses: 10 });
                    return interaction.reply({
                        content: `**Thread Invite**\n> Invite link: ${invite.url}\n(Expires in 24 hours, 10 uses)`,
                        flags: MessageFlags.Ephemeral
                    });
                } else {
                    return interaction.reply({
                        content: '**Action Failed**\n> Invites can only be created for public threads.',
                        flags: MessageFlags.Ephemeral
                    });
                }
        }
    }
};