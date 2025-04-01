const { Events, EmbedBuilder, WebhookClient, MessageFlags } = require('discord.js');
const config = require('../../../config'); 

module.exports = {
    name: Events.InteractionCreate,
    async execute(interaction) {
        if (!interaction.isModalSubmit()) return;

        if (interaction.customId === 'report_modal') {
            const reason = interaction.fields.getTextInputValue('report_reason');

            const webhookURL = config.reportlog;
            if (!webhookURL) {
                return await interaction.reply({
                    content: 'Report system is not set up properly. Please contact an admin.',
                    flags: MessageFlags.Ephemeral
                });
            }

            const webhookClient = new WebhookClient({ url: webhookURL });

            const reportEmbed = new EmbedBuilder()
                .setColor(0x191a25)
                .setAuthor({ name: interaction.user.username, iconURL: interaction.user.displayAvatarURL() })
                .setDescription(`${reason}`)

            await webhookClient.send({ embeds: [reportEmbed] });

            await interaction.reply({
                content: '**Report Submitted**\n> Your report has been submitted successfully.',
                flags: MessageFlags.Ephemeral
            });
        }
    }
};
