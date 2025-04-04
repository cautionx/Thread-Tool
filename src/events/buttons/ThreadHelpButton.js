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

            const embed1 = new EmbedBuilder()
            .setColor('Yellow')
            .setTitle('What are automatic thread discussions?')
            .setDescription('Automatic threads keep your server neat and structured. Every time someone sends a message in a discussion channel, a new thread is automatically created for that topic.')

            const embed2 = new EmbedBuilder()
            .setColor('Yellow')
            .setTitle('How do I keep my threads/non-thread channels tidy?')
            .setDescription('For the channel where automatic threads are crated use </purge messages non-thread:1357369893305061659> which will delete all messages which dont start threads.\n\n For your threads use </purge messages in-thread:1357369893305061659> which will delete all normal messages within your thread.')

            const embed3 = new EmbedBuilder()
            .setColor('Yellow')
            .setTitle('Can I open more than 1 thread?')
            .setDescription('The answer is No, you can\'t open more than one thread, you can use </threads self delete:1356371142046253056> which will delete all your open threads, if it\'s not visable to you or the bot hasn\'t picked up on thread closure.')

            await interaction.reply({
                embeds: [embed1, embed2, embed3],
                components: [row],
                flags: MessageFlags.Ephemeral
            })
        }
    }
}
