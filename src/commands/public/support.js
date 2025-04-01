const { SlashCommandBuilder } = require('discord.js')

module.exports = {
    data: new SlashCommandBuilder()
    .setName('support')
    .setDescription('Access the bots support server'),

    async execute(interaction) {
        await interaction.reply('No Support Server at this time!')
    }
}