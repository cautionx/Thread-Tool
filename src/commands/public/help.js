const { SlashCommandBuilder, StringSelectMenuBuilder, ActionRowBuilder, EmbedBuilder, ButtonBuilder, ButtonStyle, MessageFlags } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('help')
        .setDescription('Help and FAQ for Thread Tool'),

    async execute(interaction) {
        const embed = new EmbedBuilder()
            .setColor('Yellow')
            .setTitle('Thread Tool Help Menu')
            .setURL('https://thread-tool.gitbook.io/thread-tool-docs')
            .setThumbnail('https://imgur.com/dgIxbrR.png')
            .setDescription('Thread Tool is the only bot you\'ll ever need! Explore its features and set the best thread discussion system for your server!')
            .addFields(
                { name: '<:threadtool_cmds:1357774674762928271> Commands', value: '> Browse through Thread Tool\'s commands list and find new utilities!' },
                { name: '<:threadtool_faq:1357774708648575016> FAQ', value: '> Solutions for the most frequent questions our users have when implementing the bot on their server.' }
            )

        const helpmenu = new StringSelectMenuBuilder()
            .setCustomId('threadtool_helpmenu')
            .setPlaceholder('Select what you need help with')
            .addOptions(
                {
                    label: 'Commands',
                    emoji: '1357774674762928271',
                    description: 'Thread Tool\'s Command List',
                    value: 'threadtool_commands',
                },
                {
                    label: 'FAQ',
                    emoji: '1357774708648575016',
                    description: 'Thread Tool\'s Frequently Asked Questions',
                    value: 'threadtool_faq',
                },
                {
                    label: 'Support Server',
                    emoji: '1357774523138707677',
                    description: 'Thread Tool\'s Support Server',
                    value: 'threadtool_ss',
                },
                // Add other menu options here if you have them
            );

        const row = new ActionRowBuilder()
            .addComponents(helpmenu);

        await interaction.reply({
            embeds: [embed],
            components: [row],
        });
    }
};