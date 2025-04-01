const { EmbedBuilder, Events, MessageFlags, ButtonBuilder, ButtonStyle, ActionRowBuilder } = require('discord.js');

module.exports = {
    name: Events.InteractionCreate,
    async execute(interaction) {
        if (!interaction.isButton()) return;

        if (interaction.customId === 'help_thread') {

            const inviteButton = new ButtonBuilder()
            .setStyle(ButtonStyle.Link)
            .setURL('https://discord.com/oauth2/authorize?client_id=1356369351783223336')
            .setLabel('Invite');
        
            const supportButton = new ButtonBuilder()
            .setStyle(ButtonStyle.Link)
            .setURL('https://discord.com/invite/VCBWYwACgX')
            .setLabel('Support');
        
            const row = new ActionRowBuilder().addComponents(inviteButton, supportButton);        

            const embed = new EmbedBuilder()
            .setColor(0x191a25)
            .setTitle('What are automatic thread discussions?')
            .setDescription('> *Automatic threads keep your server neat and structured. Every time someone sends a message in a discussion channel, a new thread is automatically created for that topic.*')

            await interaction.reply({
                embeds: [embed],
                components: [row],
                flags: MessageFlags.Ephemeral
            })
        }
    }
}
