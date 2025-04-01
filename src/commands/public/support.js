const { SlashCommandBuilder } = require('discord.js')

module.exports = {
    data: new SlashCommandBuilder()
    .setName('support')
    .setDescription('Access the bots support server'),

    async execute(interaction) {
        await interaction.reply('https://discord.com/invite/VCBWYwACgX')
    }
}