const { ActionRowBuilder, ButtonBuilder, ButtonStyle, Events, ThreadAutoArchiveDuration, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const ThreadSettings = require('../../schemas/threads/settings');
const UserThreads = require('../../schemas/threads/user');

const THREAD_LIMIT = 15;
const COOLDOWN_DURATION = 60000; // 60 seconds cooldown for warnings and DMs
const warningCooldowns = new Map();
const activeThreadDmCooldowns = new Map(); // New Map for "Thread Already Active" DM cooldowns

const permissionNames = {
    CreatePublicThreads: PermissionFlagsBits.CreatePublicThreads,
    SendMessagesInThreads: PermissionFlagsBits.SendMessagesInThreads,
    ManageThreads: PermissionFlagsBits.ManageThreads,
    ViewChannel: PermissionFlagsBits.ViewChannel,
    SendMessages: PermissionFlagsBits.SendMessages,
    AddReactions: PermissionFlagsBits.AddReactions,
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
                            content: `**Missing Permissions**\n> The bot is missing the following permissions required to create a thread:\n> \`${botMissingPermissions.join('`, `')}\`\n> Please ensure the bot has these permissions.`,
                        }).catch(() => {});
                    } else {
                        await message.author.send({
                            content: `**Missing Permissions in ${channel.name}**\n> The bot lacks permissions to operate in <#${channel.id}>:\n> \`${botMissingPermissions.join('`, `')}\`\n> Please grant these permissions to the bot.`,
                        }).catch(() => {});
                    }
                    warningCooldowns.set(message.guild.id, currentTime);
                }
                return;
            }

            let threadSettings;
            try {
                threadSettings = await ThreadSettings.findOne({ guildId: message.guild.id });
            } catch {
                return;
            }
            if (!threadSettings || message.channel.id !== threadSettings.channelId) return;

            let userThread;
            try {
                userThread = await UserThreads.findOne({ userId: message.author.id, guildId: message.guild.id });
            } catch {
                return;
            }
            if (userThread) {
                if (botPermissions.has(PermissionFlagsBits.SendMessages)) {
                    const lastDmTime = activeThreadDmCooldowns.get(message.author.id);
                    const currentTime = Date.now();

                    if (!lastDmTime || currentTime - lastDmTime > COOLDOWN_DURATION) {
                        await message.author.send({
                            content: '**Thread Already Active**\n> You already have an active thread. Please close it using `/threads self delete` before creating a new one.',
                        }).catch(() => {});
                        activeThreadDmCooldowns.set(message.author.id, currentTime);
                    }
                }
                return;
            }

            let threadCount;
            try {
                threadCount = await UserThreads.countDocuments({ guildId: message.guild.id });
            } catch {
                return;
            }
            if (threadCount >= THREAD_LIMIT) {
                if (botPermissions.has(PermissionFlagsBits.SendMessages)) {
                    const lastDmTime = activeThreadDmCooldowns.get(message.author.id); // Reuse same Map for consistency
                    const currentTime = Date.now();

                    if (!lastDmTime || currentTime - lastDmTime > COOLDOWN_DURATION) {
                        await message.author.send({
                            content: `**Thread Limit Reached**\n> Maximum **${THREAD_LIMIT}** threads allowed in this server.`,
                        }).catch(() => {});
                        activeThreadDmCooldowns.set(message.author.id, currentTime);
                    }
                }
                return;
            }

            const requiredThreadPermissions = [
                PermissionFlagsBits.CreatePublicThreads,
                PermissionFlagsBits.SendMessagesInThreads,
                PermissionFlagsBits.ManageThreads,
            ];
            const missingThreadPermissions = requiredThreadPermissions.filter(perm => !botPermissions.has(perm));

            if (missingThreadPermissions.length > 0) {
                if (botPermissions.has(PermissionFlagsBits.SendMessages)) {
                    await channel.send({
                        content: `**Missing Thread Permissions**\n> The bot lacks the following permissions to create and manage a thread:\n> \`${missingThreadPermissions.map(p => Object.keys(permissionNames).find(key => permissionNames[key] === p)).join('`, `')}\`\n> Please grant these permissions.`,
                    }).catch(() => {});
                } else {
                    await message.author.send({
                        content: `**Missing Thread Permissions in ${channel.name}**\n> The bot lacks permissions to create and manage a thread in <#${channel.id}>:\n> \`${missingThreadPermissions.map(p => Object.keys(permissionNames).find(key => permissionNames[key] === p)).join('`, `')}\`\n> Please grant these permissions.`,
                    }).catch(() => {});
                }
                return;
            }

            const randomNumber = Math.floor(1000 + Math.random() * 9000);
            let thread;
            try {
                thread = await message.startThread({
                    name: `thread-${randomNumber}`,
                    autoArchiveDuration: ThreadAutoArchiveDuration.OneHour,
                    reason: 'Thread created for discussion.',
                });
            } catch {
                return;
            }

            const threadPermissions = thread.permissionsFor(botMember);
            const threadMissingPermissions = requiredThreadPermissions.filter(perm => !threadPermissions.has(perm));

            if (threadMissingPermissions.length > 0) {
                await thread.delete().catch(() => {});
                return;
            }

            try {
                await UserThreads.create({
                    userId: message.author.id,
                    threadId: thread.id,
                    guildId: message.guild.id,
                });
            } catch {
                await thread.delete().catch(() => {});
                return;
            }

            const buttons = [
                new ActionRowBuilder()
                    .addComponents(
                        new ButtonBuilder()
                            .setCustomId('unlock_thread')
                            .setLabel('Unlock')
                            .setEmoji('🔓')
                            .setStyle(ButtonStyle.Success),
                        new ButtonBuilder()
                            .setCustomId('lock_thread')
                            .setLabel('Lock')
                            .setEmoji('🔒')
                            .setStyle(ButtonStyle.Danger),
                        new ButtonBuilder()
                            .setCustomId('archive_thread')
                            .setLabel('Archive')
                            .setEmoji('📁')
                            .setStyle(ButtonStyle.Secondary),
                        new ButtonBuilder()
                            .setCustomId('close_thread')
                            .setLabel('Close')
                            .setEmoji('🗑️')
                            .setStyle(ButtonStyle.Danger),
                        new ButtonBuilder()
                            .setCustomId('rename_thread')
                            .setLabel('Rename')
                            .setEmoji('✏️')
                            .setStyle(ButtonStyle.Primary)
                    ),
                new ActionRowBuilder()
                    .addComponents(
                        new ButtonBuilder()
                            .setCustomId('pin_message')
                            .setLabel('Pin Last')
                            .setEmoji('📌')
                            .setStyle(ButtonStyle.Primary),
                        new ButtonBuilder()
                            .setCustomId('slowmode_thread')
                            .setLabel('Slowmode')
                            .setEmoji('⏳')
                            .setStyle(ButtonStyle.Primary),
                        new ButtonBuilder()
                            .setCustomId('invite_thread')
                            .setLabel('Invite')
                            .setEmoji('🔗')
                            .setStyle(ButtonStyle.Primary)
                    )
            ];

            const embed = new EmbedBuilder()
                .setColor(0x191a25)
                .setTitle('Thread Discussion')
                .setURL(`https://discord.com/channels/${message.guild.id}/${message.channel.id}/${message.id}`)
                .setDescription(`**${thread} is now designated for thread discussions.**\nPlease ensure all discussions remain on-topic and respectful.`);

            try {
                const threadMsg = await thread.send({
                    embeds: [embed],
                    components: [buttons],
                });
                await threadMsg.pin();
            } catch {
                await UserThreads.deleteOne({ threadId: thread.id, guildId: message.guild.id }).catch(() => {});
                await thread.delete().catch(() => {});
                return;
            }
        } catch {
            return;
        }
    }
};