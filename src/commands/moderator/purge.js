const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits, ChannelType, MessageFlags } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('purge')
        .setDescription('Deletes messages in different contexts')
        .setContexts(0)
        .addSubcommandGroup(subcommandGroup =>
            subcommandGroup
                .setName('messages')
                .setDescription('Purge messages in different contexts')
                .addSubcommand(subcommand =>
                    subcommand
                        .setName('non-thread')
                        .setDescription('Purge messages that aren\'t starting threads in a text channel')
                        .addIntegerOption(option =>
                            option
                                .setName('amount')
                                .setDescription('Number of messages to check (1-100)')
                                .setMinValue(1)
                                .setMaxValue(100)
                                .setRequired(true)))
                .addSubcommand(subcommand =>
                    subcommand
                        .setName('in-thread')
                        .setDescription('Purge messages in a thread')
                        .addChannelOption(option =>
                            option
                                .setName('thread')
                                .setDescription('The thread to purge messages from')
                                .addChannelTypes(ChannelType.PublicThread, ChannelType.PrivateThread)
                                .setRequired(true)))),

    async execute(interaction) {
        const subcommandGroup = interaction.options.getSubcommandGroup();
        const subcommand = interaction.options.getSubcommand();
        const botId = interaction.client.user.id; // Get the bot's ID

        // Check user permissions
        if (!interaction.member.permissions.has(PermissionFlagsBits.ManageMessages)) {
            return await interaction.reply({
                embeds: [new EmbedBuilder()
                    .setColor('Red')
                    .setDescription('You do not have the required permissions to use this command.')],
                flags: MessageFlags.Ephemeral
            });
        }

        await interaction.deferReply({ flags: MessageFlags.Ephemeral });

        // Check bot permissions
        const botPermissions = interaction.channel.permissionsFor(interaction.guild.members.me);
        if (!botPermissions.has(PermissionFlagsBits.ManageMessages)) {
            return await interaction.followUp({
                content: '**Missing Permissions**\n> I need `Manage Messages` permission to purge messages.',
                flags: MessageFlags.Ephemeral
            });
        }

        if (subcommandGroup === 'messages') {
            if (subcommand === 'non-thread') {
                const amount = interaction.options.getInteger('amount');

                if (interaction.channel.type !== ChannelType.GuildText) {
                    return await interaction.followUp({
                        content: '**Invalid Channel**\n> This command can only be used in text channels.',
                        flags: MessageFlags.Ephemeral
                    });
                }

                try {
                    // Fetch messages
                    const messages = await interaction.channel.messages.fetch({ limit: amount });

                    // Filter out messages that started threads AND the bot's messages
                    const nonThreadMessages = messages.filter(message => !message.hasThread && message.author.id !== botId);

                    if (nonThreadMessages.size === 0) {
                        return await interaction.followUp({
                            content: '**No Messages to Purge**\n> No non-thread-starting messages (excluding mine) found in the last ' + amount + ' messages.',
                            flags: MessageFlags.Ephemeral
                        });
                    }

                    // Delete only non-thread messages (excluding bot's)
                    await interaction.channel.bulkDelete(nonThreadMessages, true);

                    await interaction.followUp({
                        content: `**Purge Successful**\n> Deleted \`${nonThreadMessages.size}\` non-thread messages (excluding mine) from this channel.`,
                        flags: MessageFlags.Ephemeral
                    });
                } catch (error) {
                    await interaction.followUp({
                        content: '**Purge Failed**\n> Could not delete messages. They might be older than 14 days or I lack permissions.',
                        flags: MessageFlags.Ephemeral
                    });
                }
            } else if (subcommand === 'in-thread') {
                const thread = interaction.options.getChannel('thread');

                if (!thread || (thread.type !== ChannelType.PublicThread && thread.type !== ChannelType.PrivateThread)) {
                    return await interaction.followUp({
                        content: '**Invalid Thread**\n> Please select a valid thread to purge.',
                        flags: MessageFlags.Ephemeral
                    });
                }

                const messages = await thread.messages.fetch();
                const userMessageId = messages.first()?.id; // Keep the thread starter check

                // Filter out bot's messages, the thread starter, and system messages
                const messagesToDelete = messages.filter(msg =>
                    msg.author.id !== botId &&
                    msg.id !== userMessageId &&
                    !msg.system
                );

                if (messagesToDelete.size > 0) {
                    await thread.bulkDelete(messagesToDelete, true);
                    await interaction.followUp({
                        content: `**Thread Purged**\n> Deleted \`${messagesToDelete.size}\` messages (excluding mine) in <#${thread.id}>.`,
                        flags: MessageFlags.Ephemeral
                    });
                } else {
                    await interaction.followUp({
                        content: `**No Messages to Purge**\n> No messages found to delete (excluding mine) in <#${thread.id}>.`,
                        flags: MessageFlags.Ephemeral
                    });
                }
            }
        }
    }
};