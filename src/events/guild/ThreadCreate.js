// messageCreate.js
const { ActionRowBuilder, ButtonBuilder, ButtonStyle, Events, ThreadAutoArchiveDuration, PermissionFlagsBits } = require('discord.js');
const ThreadSettings = require('../../schemas/threads/settings');
const UserThreads = require('../../schemas/threads/user');

const THREAD_LIMIT = 15;
const COOLDOWN_DURATION = 60000;
const warningCooldowns = new Map();

const permissionNames = {
    CreatePublicThreads: PermissionFlagsBits.CreatePublicThreads,
    CreatePrivateThreads: PermissionFlagsBits.CreatePrivateThreads,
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

        const botPermissions = message.guild.members.me.permissions;
        const botMissingPermissions = Object.keys(permissionNames).filter(perm => !botPermissions.has(permissionNames[perm]));

        if (botMissingPermissions.length > 0) {
            const lastWarningTime = warningCooldowns.get(message.guild.id);
            const currentTime = Date.now();

            if (!lastWarningTime || currentTime - lastWarningTime > COOLDOWN_DURATION) {
                await message.channel.send({
                    content: `**Missing Permissions:**\n> The bot is missing the following permissions required to create a thread:\n> \`${botMissingPermissions.join('`, `')}\`\n> Please ensure the bot has these permissions.`,
                }).catch(() => {});

                warningCooldowns.set(message.guild.id, currentTime);
            }
            return;
        }

        const threadSettings = await ThreadSettings.findOne({ guildId: message.guild.id });
        const userThread = await UserThreads.findOne({ userId: message.author.id, guildId: message.guild.id });

        if (threadSettings && message.channel.id === threadSettings.channelId) {
            if (userThread) {
                return message.author.send('**Thread Already Active**\nYou already have an active thread. Please close it using `/threads self delete` before creating a new one.').catch(() => {});
            }

            if (await UserThreads.countDocuments({ guildId: message.guild.id }) >= THREAD_LIMIT) {
                return message.author.send(`**Thread limit reached.** Max **${THREAD_LIMIT}** threads allowed.`).catch(() => {});
            }

            const randomNumber = Math.floor(1000 + Math.random() * 9000);
            const thread = await message.startThread({
                name: `thread-${randomNumber}`,
                autoArchiveDuration: ThreadAutoArchiveDuration.OneHour,
                reason: 'Thread created for discussion.',
            });

            await UserThreads.create({
                userId: message.author.id,
                threadId: thread.id,
                guildId: message.guild.id,
            });

            // Create buttons
            const buttons = new ActionRowBuilder()
                .addComponents(
                    new ButtonBuilder()
                        .setCustomId('unlock_thread')
                        .setLabel('Unlock Thread')
                        .setStyle(ButtonStyle.Primary),
                    new ButtonBuilder()
                        .setCustomId('lock_thread')
                        .setLabel('Lock Thread')
                        .setStyle(ButtonStyle.Danger),
                    new ButtonBuilder()
                        .setCustomId('archive_thread')
                        .setLabel('Archive Thread')
                        .setStyle(ButtonStyle.Secondary),
                    new ButtonBuilder()
                        .setCustomId('close_thread')
                        .setLabel('Close Thread')
                        .setStyle(ButtonStyle.Danger)
                );

            // Add the thread management buttons to the thread message
            await thread.send({
                content: `[**Thread Discussion**](https://discord.com/channels/${message.guild.id}/${message.channel.id}/${message.id})\n> You can now discuss the content made by \`@${message.author.tag}\`.\n**Please remember to keep this thread positive as it's monitored.**`,
                components: [buttons]
            });
        }
    }
};
