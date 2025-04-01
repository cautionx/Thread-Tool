const { SlashCommandBuilder, PermissionFlagsBits, MessageFlags, EmbedBuilder } = require('discord.js');
const UserThreads = require('../../schemas/threads/user');
const handlePagination = require('../../utils/embedPagination'); // Ensure correct path

module.exports = {
    cooldown: 10,
    data: new SlashCommandBuilder()
        .setName('threads')
        .setDescription('Manage threads.')
        .setContexts(0)
        .addSubcommandGroup(group =>
            group
                .setName('self')
                .setDescription('Manage your own threads.')
                .addSubcommand(subcommand =>
                    subcommand
                        .setName('delete')
                        .setDescription('Automatically deletes all threads you have created.')
                )
        )
        .addSubcommand(subcommand =>
            subcommand
                .setName('view')
                .setDescription('View all active threads in the server.')
                .addIntegerOption(option =>
                    option
                        .setName('page')
                        .setDescription('The page number to view (defaults to 1)')
                        .setMinValue(1)
                        .setRequired(false)
                )
        ),

    async execute(interaction) {
        const subcommandGroup = interaction.options.getSubcommandGroup();
        const subcommand = interaction.options.getSubcommand();
        const userId = interaction.user.id;
        const guildId = interaction.guild.id;

        if (subcommandGroup === 'self' && subcommand === 'delete') {
            const userThreads = await UserThreads.find({ userId, guildId });

            if (!userThreads.length) {
                return await interaction.reply({
                    content: 'You have no active threads to delete.',
                    flags: MessageFlags.Ephemeral,
                });
            }

            await interaction.reply({
                content: 'Deleting all your threads in **4 seconds**...',
                flags: MessageFlags.Ephemeral,
            });

            setTimeout(async () => {
                let deletedCount = 0;

                for (const userThread of userThreads) {
                    try {
                        const thread = await interaction.guild.channels.fetch(userThread.threadId).catch(() => null);
                        if (thread) {
                            await thread.delete();
                            deletedCount++;
                        } else {
                            // If thread does not exist, remove from DB
                            await UserThreads.deleteOne({ threadId: userThread.threadId });
                        }
                    } catch (error) {
                        //console.error(`Failed to delete thread: ${userThread.threadId}`, error);
                    }
                }

                await UserThreads.deleteMany({ userId, guildId });

                await interaction.editReply({
                    content: `Successfully deleted **${deletedCount}** thread(s).`,
                    flags: MessageFlags.Ephemeral,
                });

                setTimeout(async () => {
                    try {
                        await interaction.deleteReply();
                    } catch {
                        // Ignore if already deleted
                    }
                }, 4000);
            }, 4000);
        } else if (subcommand === 'view') {
            const pageOption = interaction.options.getInteger('page') || 1;
            const threadsPerPage = 10;

            const allThreads = await UserThreads.find({ guildId }).sort({ createdAt: -1 });
            if (!allThreads.length) {
                return interaction.reply({
                    content: '**No Active Threads**\n> There are no active threads in this server.',
                    flags: MessageFlags.Ephemeral,
                });
            }

            const pages = [];
            for (let i = 0; i < allThreads.length; i += threadsPerPage) {
                const pageThreads = allThreads.slice(i, i + threadsPerPage);
                const embed = new EmbedBuilder()
                    .setTitle(`Active Threads (${allThreads.length})`)
                    .setDescription(
                        pageThreads.map((thread, index) => {
                            const relativeTime = `<t:${Math.floor(thread.createdAt / 1000)}:R>`;
                            return `<#${thread.threadId}> - <@${thread.userId}> (**${relativeTime}**)`;
                        }).join('\n') || 'No threads on this page.'
                    )
                    .setColor(0x191a25);

                pages.push(embed);
            }

            if (pageOption > pages.length) {
                return interaction.reply({
                    content: `**Invalid Page**\n> Page **${pageOption}** does not exist. There are only **${pages.length}** pages.`,
                    flags: MessageFlags.Ephemeral,
                });
            }

            await handlePagination(interaction, pages, pageOption - 1);
        }
    },
};
