const { SlashCommandBuilder } = require('discord.js')

module.exports = {
    data: new SlashCommandBuilder()
    .setName('invite')
    .setDescription('Add Thread Tool to your server'),

    async execute(interaction) {
        await interaction.reply('https://discord.com/discovery/applications/1356369351783223336')
    }
}