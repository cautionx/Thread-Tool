const { SlashCommandBuilder } = require('discord.js')

module.exports = {
    data: new SlashCommandBuilder()
    .setName('help')
    .setDescription('Learn about Thread Tool & how to use it'),

    async execute(interaction) {
        await interaction.reply({
            embeds: [embed]
        })
    }
}