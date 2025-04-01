const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const handlePagination = require('../../utils/embedPagination');
const config = require('../../../config');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('help')
        .setDescription('Get started easily'),

    async execute(interaction) {        
        const pages = [
            new EmbedBuilder()
            .setColor(0x191a25)
            .setAuthor({ name: interaction.user.username, iconURL: interaction.user.displayAvatarURL() })
            .setTitle('Homepage') // Home
            .addFields(
                { name: 'User Notice', value: 'Thread Tool is still in very early development so if you encounter any issues join our **support server** or use **/report**, thank you!' },
                { name: 'Important Links', value: '[Invite](https://discord.com/oauth2/authorize?client_id=1356369351783223336)\n[Support Server](https://discord.gg/invite/)'}
            ),
            
            new EmbedBuilder() // Step 1            
            .setColor(0x191a25)
            .setAuthor({ name: interaction.user.username, iconURL: interaction.user.displayAvatarURL() })
            .setTitle('1) Setting a Thread Discussion channel')
            .setDescription('To start of using Thread Tool properly go ahead and run </thread channel:1356371142046253057>, this will set the channel for thread discussions only.'),

            new EmbedBuilder() // Step 2
            .setColor(0x191a25)
            .setAuthor({ name: interaction.user.username, iconURL: interaction.user.displayAvatarURL() })
            .setTitle('2) Setting up Thread Support Team Roles')
            .setDescription('Run </thread roles add:1356371142046253057>, and start by adding some roles to your list which will then allow the users with these roles to control threads via the control panel inside threads.'),
        ];

        await handlePagination(interaction, pages);
    }
};
