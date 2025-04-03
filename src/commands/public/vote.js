const { SlashCommandBuilder } = require('discord.js')

module.exports = {
    data: new SlashCommandBuilder()
    .setName('vote')
    .setDescription('Upvote Thread Tool on top.gg'),

    async execute(interaction) {
        await interaction.reply('https://top.gg/bot/1356369351783223336')
    }
}