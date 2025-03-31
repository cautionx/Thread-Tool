const { ShardingManager } = require('discord.js');
const config = require('./config');
require('@colors/colors');

// start the ShardingManager
const manager = new ShardingManager('./bot.js', { token: config.token });

// event listener for shard creation
manager.on('shardCreate', shard => {
    console.log(`Launched shard ${shard.id}`.brightGreen);
});

// spawn the shards
manager.spawn();
