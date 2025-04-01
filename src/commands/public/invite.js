const { SlashCommandBuilder } = require('discord.js')

module.exports = {
    data: new SlashCommandBuilder()
    .setName('invite')
    .setDescription('Add the bot to your server'),

    async execute(interaction) {
        await interaction.reply('https://discord.com/oauth2/authorize?client_id=1356369351783223336')
    }
}