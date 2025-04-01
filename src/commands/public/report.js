const { SlashCommandBuilder, ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    cooldown: 3600,
    data: new SlashCommandBuilder()
        .setName('report')
        .setDescription('Report an issue with Thread Tool'),

    async execute(interaction) {
        const modal = new ModalBuilder()
            .setCustomId('report_modal')
            .setTitle('Report');

        const reasonInput = new TextInputBuilder()
            .setCustomId('report_reason')
            .setLabel('Report Reason')
            .setPlaceholder('Type...')
            .setStyle(TextInputStyle.Paragraph)
            .setRequired(true);

        const reasonRow = new ActionRowBuilder().addComponents(reasonInput);

        modal.addComponents(reasonRow);

        await interaction.showModal(modal);
    }
};
