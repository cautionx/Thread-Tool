const { SlashCommandBuilder, PermissionFlagsBits, MessageFlags, ChannelType, EmbedBuilder, ButtonStyle, ActionRowBuilder } = require('discord.js');
const ThreadSettings = require('../../schemas/threads/settings');
const UserThreads = require('../../schemas/threads/user');
const { ButtonBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('thread')
        .setDescription('Manage thread settings for your server.')
        .setContexts(0)
        .addSubcommandGroup(subcommandGroup =>
            subcommandGroup
                .setName('channel')
                .setDescription('Manage the discussion channel for automatic threads')
                .addSubcommand(subcommand =>
                    subcommand
                        .setName('set')
                        .setDescription('Channel where automatic threads should be created')
                        .addChannelOption(option =>
                            option
                                .setName('text_channel')
                                .setDescription('The text channel to monitor for thread creation')
                                .addChannelTypes(ChannelType.GuildText)
                                .setRequired(true)))
                .addSubcommand(subcommand =>
                    subcommand
                        .setName('remove')
                        .setDescription('Remove the channel for automatic thread creation')))
        .addSubcommandGroup(subcommandGroup =>
            subcommandGroup
                .setName('roles')
                .setDescription('Manage roles that can manage threads')
                .addSubcommand(subcommand =>
                    subcommand
                        .setName('add')
                        .setDescription('Add roles that can manage threads')
                        .addRoleOption(option =>
                            option
                                .setName('role')
                                .setDescription('The role to allow thread management')
                                .setRequired(true)))
                .addSubcommand(subcommand =>
                    subcommand
                        .setName('list')
                        .setDescription('List roles that can manage threads'))
                .addSubcommand(subcommand =>
                    subcommand
                        .setName('remove')
                        .setDescription('Remove a role from managing threads')
                        .addRoleOption(option =>
                            option
                                .setName('role')
                                .setDescription('The role to remove from thread management')
                                .setRequired(true))))
        .addSubcommand(subcommand =>
            subcommand
                .setName('archive')
                .setDescription('Archive a specific thread')
                .addChannelOption(option =>
                    option
                        .setName('thread')
                        .setDescription('The thread to close.')
                        .setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('lock')
                .setDescription('Lock a specific thread to prevent messages')
                .addChannelOption(option =>
                    option
                        .setName('thread')
                        .setDescription('The thread to lock')
                        .setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('unlock')
                .setDescription('Unlock a specific thread to allow messages')
                .addChannelOption(option =>
                    option
                        .setName('thread')
                        .setDescription('The thread to unlock')
                        .setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('purge')
                .setDescription('Purge messages in a thread')
                .addChannelOption(option =>
                    option
                        .setName('thread')
                        .setDescription('The thread to purge messages from')
                        .setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('delete')
                .setDescription('Completely delete a specific thread')
                .addChannelOption(option =>
                    option
                        .setName('thread')
                        .setDescription('The thread to delete')
                        .setRequired(true))),

    async execute(interaction) {
        const subcommandGroup = interaction.options.getSubcommandGroup();
        const subcommand = interaction.options.getSubcommand();
        const guildId = interaction.guild.id;

        if (!interaction.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
            return await interaction.reply({
                embeds: [new EmbedBuilder()
                    .setColor('Red')
                    .setDescription('You do not have the required permissions to use this command.')
                ],
                flags: MessageFlags.Ephemeral
            });
        }

        await interaction.deferReply({ flags: MessageFlags.Ephemeral });

        const requiredPermissions = [
            PermissionFlagsBits.ManageThreads,
            PermissionFlagsBits.SendMessages,
            PermissionFlagsBits.ViewChannel
        ];

        const missingPermissions = interaction.guild.members.me.permissions.missing(requiredPermissions);

        if (missingPermissions.length > 0) {
            return await interaction.followUp({
                content: `**Missing Permissions**\n> \`${missingPermissions.join(', ')}\``,
                flags: MessageFlags.Ephemeral
            });
        }

        if (subcommandGroup === 'channel' && subcommand === 'set') {
            const channel = interaction.options.getChannel('text_channel');

            if (channel.type !== ChannelType.GuildText) {
                return await interaction.followUp({
                    content: '**Invalid Text Channel**\n> Please select a valid text channel.',
                    flags: MessageFlags.Ephemeral
                });
            }

            const existingSettings = await ThreadSettings.findOne({ guildId });
            if (existingSettings && existingSettings.channelId) {
                return await interaction.followUp({
                    content: `**Channel Already Set**\n> A discussion channel (<#${existingSettings.channelId}>) is already set. Use \`/thread channel remove\` to remove it first.`,
                    flags: MessageFlags.Ephemeral
                });
            }

            // Preserve existing allowedRoles or initialize as empty array
            await ThreadSettings.findOneAndUpdate(
                { guildId },
                { guildId, channelId: channel.id, allowedRoles: existingSettings?.allowedRoles || [] },
                { upsert: true, new: true }
            );

            try {
                const botPermissions = channel.permissionsFor(interaction.guild.members.me);
                if (!botPermissions.has(PermissionFlagsBits.SendMessages)) {
                    return await interaction.followUp({
                        content: `**Missing Permissions**\n> I don't have permission to send messages in ${channel}.`,
                        flags: MessageFlags.Ephemeral
                    });
                }

                // Set slowmode to 15 seconds
                if (botPermissions.has(PermissionFlagsBits.ManageChannels)) {
                    await channel.setRateLimitPerUser(15, 'Slowmode set for automatic thread channel');
                } else {
                    return await interaction.followUp({
                        content: `**Missing Permissions**\n> I need \`Manage Channels\` permission to set slowmode in <#${channel.id}>.`,
                        flags: MessageFlags.Ephemeral
                    });
                }

                const buttons = new ButtonBuilder()
                    .setCustomId('help_thread')
                    .setStyle(ButtonStyle.Success)
                    .setLabel('Help');

                const inviteButton = new ButtonBuilder()
                    .setStyle(ButtonStyle.Link)
                    .setURL('https://discord.com/oauth2/authorize?client_id=1356369351783223336')
                    .setLabel('Invite');

                const supportButton = new ButtonBuilder()
                    .setStyle(ButtonStyle.Link)
                    .setURL('https://discord.com/invite/VCBWYwACgX')
                    .setLabel('Support');

                const row = new ActionRowBuilder().addComponents(buttons, inviteButton, supportButton);

                const embed = new EmbedBuilder()
                    .setColor(0x191a25)
                    .setAuthor({ name: interaction.client.user.username, iconURL: interaction.client.user.displayAvatarURL() })
                    .setDescription(`**<#${channel.id}> is now designated for automatic thread discussions.**\nWhenever a message is sent here, a new thread will automatically be created to keep discussions organized.\n\n**Slowmode:** 15 seconds has been applied to this channel to prevent spam.`);

                const message = await channel.send({
                    embeds: [embed],
                    components: [row]
                });
                await message.pin();
            } catch (error) {
                return await interaction.followUp({
                    content: '**Error Setting Up Channel**\n> Failed to set up the discussion channel or apply slowmode. Check permissions and try again.',
                    flags: MessageFlags.Ephemeral
                });
            }

            await interaction.followUp({
                content: `**Thread Channel Set**\n> Threads will now be automatically created in <#${channel.id}> with a 15-second slowmode.`,
            });
        } else if (subcommandGroup === 'channel' && subcommand === 'remove') {
            const settings = await ThreadSettings.findOne({ guildId });
            if (!settings || !settings.channelId) {
                return await interaction.followUp({
                    content: '**No Channel Set**\n> There is no discussion channel to remove.',
                    flags: MessageFlags.Ephemeral
                });
            }
            await ThreadSettings.findOneAndDelete({ guildId });
            await interaction.followUp({
                content: '**Thread Channel Removed**\n> Thread channel has been removed from your server.',
            });
        } else if (subcommandGroup === 'roles' && subcommand === 'add') {
            const role = interaction.options.getRole('role');
            const settings = await ThreadSettings.findOne({ guildId });

            await ThreadSettings.findOneAndUpdate(
                { guildId },
                { 
                    guildId, 
                    channelId: settings?.channelId || null, 
                    $addToSet: { allowedRoles: role.id } 
                },
                { upsert: true, new: true }
            );
            await interaction.followUp({
                content: `**Role Added**\n> ${role} can now manage threads.`,
            });
        } else if (subcommandGroup === 'roles' && subcommand === 'list') {
            const settings = await ThreadSettings.findOne({ guildId });
            if (!settings || !settings.allowedRoles || settings.allowedRoles.length === 0) {
                return await interaction.followUp({
                    content: '**No Roles Added**\n> No roles are currently allowed to manage threads.',
                });
            }
            await interaction.followUp({
                content: `**Allowed Roles**\n> ${settings.allowedRoles.map(roleId => {
                    const role = interaction.guild.roles.cache.get(roleId);
                    return role ? `<@&${role.id}> - Access to **Thread Control Panel**` : '';
                }).filter(Boolean).join('\n> ')}`
            });
        } else if (subcommandGroup === 'roles' && subcommand === 'remove') {
            const role = interaction.options.getRole('role');
            const settings = await ThreadSettings.findOne({ guildId });

            if (!settings || !settings.allowedRoles.includes(role.id)) {
                return await interaction.followUp({
                    content: `**Role Not Found**\n> ${role} is not currently allowed to manage threads.`,
                    flags: MessageFlags.Ephemeral
                });
            }

            await ThreadSettings.findOneAndUpdate(
                { guildId },
                { $pull: { allowedRoles: role.id } },
                { new: true }
            );
            await interaction.followUp({
                content: `**Role Removed**\n> ${role} can no longer manage threads.`,
            });
        } else if (subcommand === 'archive') {
            const thread = interaction.options.getChannel('thread');

            if (!thread || (thread.type !== ChannelType.PublicThread && thread.type !== ChannelType.PrivateThread)) {
                return await interaction.followUp({
                    content: '**Invalid Thread**\n> Please select a valid thread to archive.',
                    flags: MessageFlags.Ephemeral
                });
            }

            await interaction.followUp({
                content: `**Archiving Thread**\n> <#${thread.id}> will be archived in 4 seconds.`,
            });

            setTimeout(async () => {
                await thread.setArchived(true, 'Thread closed by command.');
                await UserThreads.findOneAndDelete({
                    threadId: thread.id,
                    guildId: interaction.guild.id
                });
            }, 4000);
        } else if (subcommand === 'lock') {
            const thread = interaction.options.getChannel('thread');

            if (!thread || (thread.type !== ChannelType.PublicThread && thread.type !== ChannelType.PrivateThread)) {
                return await interaction.followUp({
                    content: '**Invalid Thread**\n> Please select a valid thread to lock.',
                    flags: MessageFlags.Ephemeral
                });
            }

            await thread.setLocked(true);
            await interaction.followUp({
                content: `**Thread Locked**\n> <#${thread.id}> has been locked.`,
            });
        } else if (subcommand === 'unlock') {
            const thread = interaction.options.getChannel('thread');

            if (!thread || (thread.type !== ChannelType.PublicThread && thread.type !== ChannelType.PrivateThread)) {
                return await interaction.followUp({
                    content: '**Invalid Thread**\n> Please select a valid thread to unlock.',
                    flags: MessageFlags.Ephemeral
                });
            }

            await thread.setLocked(false);
            await interaction.followUp({
                content: `**Thread Unlocked**\n> <#${thread.id}> has been unlocked.`,
            });
        } else if (subcommand === 'purge') {
            const thread = interaction.options.getChannel('thread');

            if (!thread || (thread.type !== ChannelType.PublicThread && thread.type !== ChannelType.PrivateThread)) {
                return await interaction.followUp({
                    content: '**Invalid Thread**\n> Please select a valid thread to purge.',
                    flags: MessageFlags.Ephemeral
                });
            }

            const messages = await thread.messages.fetch();
            const botMessageId = messages.find(msg => msg.author.id === interaction.client.user.id)?.id;
            const userMessageId = messages.first()?.id;
            const messagesToDelete = messages.filter(msg => msg.id !== botMessageId && msg.id !== userMessageId && !msg.system);

            if (messagesToDelete.size > 0) {
                await thread.bulkDelete(messagesToDelete, true);
                await interaction.followUp({
                    content: `**Thread Purged**\n> Deleted **${messagesToDelete.size}** messages in <#${thread.id}>.`,
                });
            } else {
                await interaction.followUp({
                    content: `**No Messages to Purge**\n> No messages found to delete in <#${thread.id}>.`,
                });
            }
        } else if (subcommand === 'delete') {
            const thread = interaction.options.getChannel('thread');

            if (!thread || (thread.type !== ChannelType.PublicThread && thread.type !== ChannelType.PrivateThread)) {
                return await interaction.followUp({
                    content: '**Invalid Thread**\n> Please select a valid thread to delete.',
                    flags: MessageFlags.Ephemeral
                });
            }

            await interaction.followUp({
                content: `**Deleting Thread**\n> <#${thread.id}> will be deleted in 4 seconds.`,
            });

            setTimeout(async () => {
                await thread.delete('Thread deleted by command.');
                await UserThreads.findOneAndDelete({
                    threadId: thread.id,
                    guildId: interaction.guild.id
                });
            }, 4000);
        }
    },
};