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
                            content: `**Missing Permissions**\n> Bot lacks: \`${botMissingPermissions.join('`, `')}\``,
                        }).catch(() => {});
                    } else {
                        await message.author.send({
                            content: `**Missing Permissions in ${channel.name}**\n> Bot lacks: \`${botMissingPermissions.join('`, `')}\``,
                        }).catch(() => {});
                    }
                    warningCooldowns.set(message.guild.id, currentTime);
                }
                return;
            }

            const threadSettings = await ThreadSettings.findOne({ guildId: message.guild.id });
            if (!threadSettings || message.channel.id !== threadSettings.channelId) return;

            const userThread = await UserThreads.findOne({ userId: message.author.id, guildId: message.guild.id });
            if (userThread) {
                const lastDmTime = activeThreadDmCooldowns.get(message.author.id);
                const currentTime = Date.now();

                if (!lastDmTime || currentTime - lastDmTime > COOLDOWN_DURATION) {
                    await message.author.send({
                        content: '**Thread Already Active**\n> Close your existing thread with `/threads self delete` first.',
                    }).catch(() => {});
                    activeThreadDmCooldowns.set(message.author.id, currentTime);
                }
                return;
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

            const requiredThreadPermissions = [
                PermissionFlagsBits.CreatePublicThreads,
                PermissionFlagsBits.SendMessagesInThreads,
                PermissionFlagsBits.ManageThreads,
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

            const threadPermissions = thread.permissionsFor(botMember);
            const threadMissingPermissions = requiredThreadPermissions.filter(perm => !threadPermissions.has(perm));

            if (threadMissingPermissions.length > 0) {
                await thread.delete().catch(() => {});
                if (botPermissions.has(PermissionFlagsBits.SendMessages)) {
                    await channel.send({
                        content: `**Thread Creation Failed**\n> Bot lacks permissions in thread: \`${threadMissingPermissions.map(p => Object.keys(permissionNames).find(key => permissionNames[key] === p)).join('`, `')}\``,
                    }).catch(() => {});
                }
                return;
            }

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

            const threadlink = `https://discord.com/channels/${message.guild.id}/${message.channel.id}/${message.id}`

            const embed = new EmbedBuilder()
                .setColor(0x191a25)
                .setTitle('Thread Discussion')
                .setURL(`${threadlink}`)
                .setDescription(`**<#${thread.id}> is now designated for thread discussions.**\nPlease ensure all discussions remain on-topic and respectful.\n\n**Buttons**
                🔓 - **[Unlocks](${threadlink})** the thread for everyone.
                🔒 - **[Locks](${threadlink})** the thread to prevent new messages.
                🗑️ - **[Close](${threadlink})** the thread.
                📁 - **[Archive](${threadlink})** the thread without closing.
                ✏️ - **[Rename](${threadlink})** the thread.
                📌 - **[Pins](${threadlink})** the last message in the thread.
                ⏳ - **[Slowmode](${threadlink})** to limit message frequency.`);
            try {
                const threadMsg = await thread.send({
                    embeds: [embed],
                    components: buttons,
                });
                await threadMsg.pin();
            } catch (error) {
                console.error('Error sending embed/buttons:', error);
                await UserThreads.deleteOne({ threadId: thread.id, guildId: thread.guild.id }).catch(err => console.error('Error deleting thread record:', err));
                await thread.delete().catch(() => {});
                if (botPermissions.has(PermissionFlagsBits.SendMessages)) {
                    await channel.send({
                        content: '**Thread Setup Failed**\n> Couldn’t send control panel. Check bot permissions or try again.',
                    }).catch(() => {});
                }
                return;
            }
        } catch (error) {
            // console.error('Outer error in MessageCreate:', error);
            return;
        }
    }
};