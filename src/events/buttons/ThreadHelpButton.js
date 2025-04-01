const { EmbedBuilder, Events, MessageFlags } = require('discord.js');

module.exports = {
    name: Events.InteractionCreate,
    async execute(interaction) {
        if (!interaction.isButton()) return;

        if (interaction.customId === 'help_thread') {
            const embed = new EmbedBuilder()
            .setTitle('What are automatic thread discussions?')
            .setDescription('> *Automatic threads keep your server neat and structured. Every time someone sends a message in a discussion channel, a new thread is automatically created for that topic.*')

            await interaction.reply({
                embeds: [embed],
                flags: MessageFlags.Ephemeral
            })
        }
    }
}
