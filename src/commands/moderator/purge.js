const { SlashCommandBuilder, EmbedBuilder, MessageFlags, PermissionFlagsBits } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('purge')
        .setDescription('Deletes a specified number of messages')
        .setContexts(0)
        .addIntegerOption(option =>
            option.setName('amount')
                .setDescription('Number of messages to delete (1-100)')
                .setRequired(true)
        ),
    async execute(interaction) {
        const amount = interaction.options.getInteger('amount');

        if (!interaction.member.permissions.has(PermissionFlagsBits.ManageMessages)) {
            return await interaction.reply({
                embeds: [new EmbedBuilder()
                    .setColor('Red')
                    .setDescription('You do not have the required permissions to use this command.')],

                flags: MessageFlags.Ephemeral
            });
        }

        if (amount < 1 || amount > 100) {
            return interaction.reply({ content: '**Amount Invalid**\n> Amount must be between \`1\` and \`100\`.', flags: MessageFlags.Ephemeral });
        }

        const messages = await interaction.channel.bulkDelete(amount, true);
        return interaction.reply({ content: `**Purge Successful**\n> Deleted \`${messages.size}\` messages.`, flags: MessageFlags.Ephemeral });
    }
};
