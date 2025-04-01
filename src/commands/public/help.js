const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const handlePagination = require('../../utils/embedPagination');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('help')
        .setDescription('Get started easily'),

    async execute(interaction) {
        // Fetch all commands registered in the bot
        const commands = interaction.client.application.commands.cache;

        // Format commands into fields
        const commandFields = commands.map(cmd => ({
            name: `\`/${cmd.name}\``,
            value: cmd.description || 'No description provided.',
            inline: false
        }));

        const pages = [
            new EmbedBuilder()
                .setColor(0x191a25)
                .setAuthor({ name: interaction.user.username, iconURL: interaction.user.displayAvatarURL() })
                .setTitle('Homepage')
                .addFields(
                    { name: 'User Notice', value: 'Thread Tool is still in very early development, so if you encounter any issues, join our **support server** or use **/report**, thank you!' },
                    { name: 'Important Links', value: '[Invite](https://discord.com/oauth2/authorize?client_id=1356369351783223336)\n[Support Server](https://discord.com/invite/VCBWYwACgX)' }
                ),

            new EmbedBuilder()
                .setColor(0x191a25)
                .setAuthor({ name: interaction.user.username, iconURL: interaction.user.displayAvatarURL() })
                .setTitle('1) Setting a Thread Discussion Channel')
                .setDescription('Run </thread channel:1356371142046253057> to set the channel for thread discussions.'),

            new EmbedBuilder()
                .setColor(0x191a25)
                .setAuthor({ name: interaction.user.username, iconURL: interaction.user.displayAvatarURL() })
                .setTitle('2) Setting up Thread Support Team Roles')
                .setDescription('Run </thread roles add:1356371142046253057> to add roles that can control threads.'),

            new EmbedBuilder()
                .setColor(0x191a25)
                .setAuthor({ name: interaction.user.username, iconURL: interaction.user.displayAvatarURL() })
                .setTitle('Commands')
                .addFields(commandFields)
        ];

        await handlePagination(interaction, pages);
    }
};
