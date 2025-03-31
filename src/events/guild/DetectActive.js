const { ChannelType, Events } = require('discord.js');
const ThreadSettings = require('../../schemas/threads/settings');
const UserThreads = require('../../schemas/threads/user');

module.exports = {
    name: Events.MessageCreate,
    async execute(message) {
        // Ignore messages from bots or system messages
        if (message.author.bot || message.system) return;

        // Ensure the message is in a guild
        if (!message.guild) return;

        // Get the guild and channel IDs
        const guildId = message.guild.id;
        const channelId = message.channel.id;

        try {
            // Find the discussion channel for the guild
            const threadSettings = await ThreadSettings.findOne({ guildId });

            // Check if the message was sent in the designated discussion channel
            if (!threadSettings || threadSettings.channelId !== channelId) return;

            // Check if the user has an active thread in the current guild
            const userThread = await UserThreads.findOne({
                guildId,
                userId: message.author.id
            });

            // If the user has an active thread, delete their message without warning
            if (userThread) {
                await message.delete();
            }
        } catch (error) {
        }
    }
};
