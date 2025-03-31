const { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } = require('discord.js');
const UserThreads = require('../../schemas/threads/user');

module.exports = {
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
        ),

    async execute(interaction) {
        const userId = interaction.user.id;
        const guildId = interaction.guild.id;

        if (
            interaction.options.getSubcommandGroup() === 'self' &&
            interaction.options.getSubcommand() === 'delete'
        ) {
            await interaction.reply({
                content: 'Deleting all your threads in **4 seconds**...',
                flags: MessageFlags.Ephemeral,
            });

            // Fetch the user's threads in the guild
            const userThreads = await UserThreads.find({ userId, guildId });

            if (!userThreads.length) {
                await interaction.followUp({
                    content: 'You have no active threads to delete.',
                    flags: MessageFlags.Ephemeral,
                });
                return setTimeout(() => interaction.deleteReply(), 4000);
            }

            setTimeout(async () => {
                for (const userThread of userThreads) {
                    try {
                        const thread = await interaction.guild.channels.fetch(userThread.threadId);
                        if (thread) {
                            await thread.delete();
                        }
                    } catch (error) {
                        if (error.code === 10003) {
                            // Channel does not exist, remove from database
                            await UserThreads.deleteOne({ userId, threadId: userThread.threadId });
                        }
                    }
                }

                // Remove all deleted threads from the database
                await UserThreads.deleteMany({ userId, guildId });

                // Delete the initial message after 4 seconds
                setTimeout(async () => {
                    try {
                        await interaction.deleteReply();
                    } catch {
                        // Ignore if already deleted
                    }
                }, 4000);
            }, 4000);
        }
    },
};
