const { SlashCommandBuilder } = require('discord.js')

module.exports = {
    data: new SlashCommandBuilder()
    .setName('support')
    .setDescription('Access Thread Tool support server'),

    async execute(interaction) {
        await interaction.reply('https://discord.com/invite/VCBWYwACgX')
    }
}