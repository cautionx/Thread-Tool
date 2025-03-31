const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'ping',
    description: 'Replies with Pong! Displays latency, shard information, and guild details.',
    pcooldown: 5,
    async execute(message, args) {
            const ping = message.client.ws.ping;

            const shardId = message.guild.shardId;
            const totalShards = message.client.shard ? message.client.shard.count : 1;

            //const guildName = message.guild.name;
            //const guildIconURL = message.guild.iconURL({ dynamic: true, size: 1024 }); 

            const embed = new EmbedBuilder()
                .setTitle(`Shard [ ${shardId} ]`)
                .setColor('Yellow')
                //.setAuthor({ name: `${guildName}`, iconURL: guildIconURL })
                .setDescription(`**Latency:** \`${ping}ms\`\n**Shard ID:** \`${shardId + 1}\`/\`${totalShards}\``)

            await message.channel.send({ embeds: [embed] });
    },
};
