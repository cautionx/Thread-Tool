const { Events, EmbedBuilder, WebhookClient, MessageFlags } = require('discord.js');
const config = require('../../../config'); 

module.exports = {
    name: Events.InteractionCreate,
    async execute(interaction) {
        if (!interaction.isModalSubmit()) return;

        if (interaction.customId === 'report_modal') {
            const userId = interaction.fields.getTextInputValue('report_user_id');
            const reason = interaction.fields.getTextInputValue('report_reason');

            if (!/^\d{17,20}$/.test(userId)) {
                return await interaction.reply({
                    content: '**Invalid Discord ID**\n Please enter a valid user ID.',
                    flags: MessageFlags.Ephemeral
                });
            }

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
                .setTitle('New User Report')
                .addFields(
                    { name: 'User ID', value: `\`${userId}\``, inline: true },
                    { name: 'Reported By', value: `<@${interaction.user.id}>`, inline: true },
                    { name: 'Reason', value: `\`\`\`${reason}\`\`\``}
                )
                .setFooter({ text: `Reported at` })
                .setTimestamp();

            await webhookClient.send({ embeds: [reportEmbed] });

            await interaction.reply({
                content: '**Report Submitted**\n> Your report has been submitted successfully.',
                flags: MessageFlags.Ephemeral
            });
        }
    }
};
