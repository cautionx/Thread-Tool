const { SlashCommandBuilder, MessageFlags } = require('discord.js');

module.exports = {
    devMode: true,
    data: new SlashCommandBuilder()
        .setName('ping')
        .setDescription('Check how Thread Tool is doing!'),
    async execute(interaction) {
        await interaction.deferReply({ flags: MessageFlags.Ephemeral }); 

        const startTime = Date.now();
        const apiLatency = (interaction.client.ws.ping / 1000).toFixed(4); 
        const serverCount = interaction.client.guilds.cache.size; 
        const loadingEmoji = '<a:threadtool_loading:1357782612294369280>';

        await interaction.editReply({ content: `${loadingEmoji}`, flags: MessageFlags.Ephemeral });

        const endTime = Date.now();
        const botLatency = endTime - startTime;

        await interaction.editReply({
            content: `Discord Bot ⇒ \`${botLatency}\`ms\nDiscord Websocket ⇒ \`${apiLatency}\`ms\nServer Count ⇒ \`${serverCount}\` servers`,
            flags: MessageFlags.Ephemeral
        });
    },
};