const { ActionRowBuilder, ButtonBuilder, ButtonStyle, Events, ThreadAutoArchiveDuration, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const ThreadSettings = require('../../schemas/threads/settings');
const UserThreads = require('../../schemas/threads/user');

const THREAD_LIMIT = 15;
const COOLDOWN_DURATION = 60000;

const warningCooldowns = new Map();
const activeThreadDmCooldowns = new Map();

const permissionNames = {
    CreatePublicThreads: PermissionFlagsBits.CreatePublicThreads,
    SendMessagesInThreads: PermissionFlagsBits.SendMessagesInThreads,
    ManageThreads: PermissionFlagsBits.ManageThreads,
};

module.exports = {
    name: Events.MessageCreate,
    async execute(message) {
        if (message.author.bot) return;

        try {
            const botMember = message.guild.members.me;
            const channel = message.channel;

            const botPermissions = channel.permissionsFor(botMember);
            const botMissingPermissions = Object.keys(permissionNames).filter(perm => !botPermissions.has(permissionNames[perm]));

            if (botMissingPermissions.length > 0) {
                const lastWarningTime = warningCooldowns.get(message.guild.id);
                const currentTime = Date.now();

                if (!lastWarningTime || currentTime - lastWarningTime > COOLDOWN_DURATION) {
                    if (botPermissions.has(PermissionFlagsBits.SendMessages)) {
                        await channel.send({
                            content: `**Missing Permissions**\n> Bot lacks: \`${botMissingPermissions.join('`, `')}\``,
                        }).catch(() => {});
                    }
                    warningCooldowns.set(message.guild.id, currentTime);
                }
                return;
            }

            const threadSettings = await ThreadSettings.findOne({ guildId: message.guild.id });
if (!threadSettings || message.channel.id !== threadSettings.channelId) return;

const userThreads = await UserThreads.find({ userId: message.author.id, guildId: message.guild.id });

if (userThreads.length > 0) {
    // Sort by creation time to keep the first thread
    userThreads.sort((a, b) => a.createdAt - b.createdAt);

    // Keep the first thread, delete any others
    const threadsToDelete = userThreads.slice(1);
    for (const t of threadsToDelete) {
        try {
            const threadChannel = await message.guild.channels.fetch(t.channelId);
            if (threadChannel?.isThread()) await threadChannel.delete('Cleanup duplicate thread');
        } catch (e) {
        }
        await UserThreads.deleteOne({ _id: t._id });
    }

    // Notify the user if cooldown allows
    const lastDmTime = activeThreadDmCooldowns.get(message.author.id);
    const currentTime = Date.now();
    if (!lastDmTime || currentTime - lastDmTime > COOLDOWN_DURATION) {
        await message.author.send({
            content: '**Thread Already Active**\n> Close your existing thread with `/threads self delete` first.',
        }).catch(() => {});
        activeThreadDmCooldowns.set(message.author.id, currentTime);
    }

    return; // Exit early to prevent creating a new thread
}

            const threadCount = await UserThreads.countDocuments({ guildId: message.guild.id });
            if (threadCount >= THREAD_LIMIT) {
                const lastDmTime = activeThreadDmCooldowns.get(message.author.id);
                const currentTime = Date.now();

                if (!lastDmTime || currentTime - lastDmTime > COOLDOWN_DURATION) {
                    await message.author.send({
                        content: `**Thread Limit Reached**\n> Max ${THREAD_LIMIT} threads allowed.`,
                    }).catch(() => {});
                    activeThreadDmCooldowns.set(message.author.id, currentTime);
                }
                return;
            }

            // Permissions required to create the thread and send the initial message
            const requiredThreadPermissions = [
                PermissionFlagsBits.CreatePublicThreads,
                PermissionFlagsBits.SendMessagesInThreads,
            ];
            const missingThreadPermissions = requiredThreadPermissions.filter(perm => !botPermissions.has(perm));

            if (missingThreadPermissions.length > 0) {
                if (botPermissions.has(PermissionFlagsBits.SendMessages)) {
                    await channel.send({
                        content: `**Missing Thread Permissions**\n> Bot lacks: \`${missingThreadPermissions.map(p => Object.keys(permissionNames).find(key => permissionNames[key] === p)).join('`, `')}\``,
                    }).catch(() => {});
                }
                return;
            }

            const randomNumber = Math.floor(1000 + Math.random() * 9000);
            const thread = await message.startThread({
                name: `thread-${randomNumber}`,
                autoArchiveDuration: ThreadAutoArchiveDuration.OneHour,
                reason: 'Thread created for discussion.',
            });

            // Check for ManageThreads permission for thread management features
            const threadPermissions = thread.permissionsFor(botMember);
            const hasManageThreads = threadPermissions.has(PermissionFlagsBits.ManageThreads);
            const manageThreadsWarning = !hasManageThreads
                ? '\n⚠️ **Note:** The bot lacks `ManageThreads` permission, so some features (e.g., locking, unlocking, archiving) may not work.'
                : '';

            await UserThreads.create({
                userId: message.author.id,
                threadId: thread.id,
                guildId: message.guild.id,
                messageId: message.id,
            });

            const buttons = [
                new ActionRowBuilder()
                    .addComponents(
                        new ButtonBuilder()
                            .setCustomId('unlock_thread')
                            .setEmoji('🔓')
                            .setStyle(ButtonStyle.Secondary),
                        new ButtonBuilder()
                            .setCustomId('lock_thread')
                            .setEmoji('🔒')
                            .setStyle(ButtonStyle.Secondary),
                        new ButtonBuilder()
                            .setCustomId('close_thread')
                            .setEmoji('🗑️')
                            .setStyle(ButtonStyle.Secondary),
                        new ButtonBuilder()
                            .setCustomId('archive_thread')
                            .setEmoji('📁')
                            .setStyle(ButtonStyle.Secondary),
                        new ButtonBuilder()
                            .setCustomId('rename_thread')
                            .setEmoji('✏️')
                            .setStyle(ButtonStyle.Secondary)
                    ),
                new ActionRowBuilder()
                    .addComponents(
                        new ButtonBuilder()
                            .setCustomId('pin_message')
                            .setEmoji('📌')
                            .setStyle(ButtonStyle.Secondary),
                        new ButtonBuilder()
                            .setCustomId('slowmode_thread')
                            .setEmoji('⏳')
                            .setStyle(ButtonStyle.Secondary),
                    ),
            ];

            const threadlink = `https://discord.com/channels/${message.guild.id}/${message.channel.id}/${message.id}`;

            const embed = new EmbedBuilder()
                .setColor(0x191a25)
                .setTitle('Thread Discussion')
                .setURL(threadlink)
                .setDescription(`**<#${thread.id}> is now designated for thread discussions.**\nPlease ensure all discussions remain on-topic and respectful. ${manageThreadsWarning}`)
                .addFields({
                    name: 'Thread Panel',
                    value: `🔓 - **[Unlocks](${threadlink})** the thread for everyone.  
        🔒 - **[Locks](${threadlink})** the thread to prevent new messages.  
        🗑️ - **[Close](${threadlink})** the thread.  
        📁 - **[Archive](${threadlink})** the thread without closing.  
        ✏️ - **[Rename](${threadlink})** the thread.  
        📌 - **[Pins](${threadlink})** the last message in the thread.  
        ⏳ - **[Slowmode](${threadlink})** to limit message frequency.`,
                    inline: false
                });

            try {
                const threadMsg = await thread.send({
                    embeds: [embed],
                    components: buttons,
                });
                await threadMsg.pin();
            } catch (error) {
                // console.error('Error sending embed/buttons:', error);
                // If we have ManageThreads, clean up the thread
                if (botPermissions.has(PermissionFlagsBits.ManageThreads)) {
                    await UserThreads.deleteOne({ threadId: thread.id, guildId: thread.guild.id }).catch();
                    await thread.delete().catch(() => {});
                }
                if (botPermissions.has(PermissionFlagsBits.SendMessages)) {
                    await channel.send({
                        content: '**Thread Setup Failed**\n> Couldn\'t send control panel. Check bot permissions or try again.',
                    }).catch(() => {});
                }
                return;
            }
        } catch (error) {
            // console.error('Outer error in MessageCreate:', error);
            return;
        }
    },
};