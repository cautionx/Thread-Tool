const { Events, PermissionFlagsBits } = require('discord.js');
const ThreadSettings = require('../../schemas/threads/settings'); // Adjust path as needed
const UserThreads = require('../../schemas/threads/user'); // Adjust path as needed

module.exports = {
    name: Events.ThreadDelete,
    async execute(thread) {
        try {
            // Step 1: Verify the Parent Channel
            const parentChannel = thread.parent;
            if (!parentChannel) return;

            const threadSettings = await ThreadSettings.findOne({ guildId: thread.guild.id });
            if (!threadSettings || parentChannel.id !== threadSettings.channelId) return;

            // Step 2: Check Bot Permissions
            const botPermissions = parentChannel.permissionsFor(thread.guild.members.me);
            if (!botPermissions.has(PermissionFlagsBits.SendMessages)) return;

            // Step 3: Retrieve the Original Message ID
            const threadData = await UserThreads.findOne({ threadId: thread.id, guildId: thread.guild.id });
            if (!threadData || !threadData.messageId) return;

            // Step 4: Fetch and Reply to the Original Message
            const originalMessage = await parentChannel.messages.fetch(threadData.messageId).catch(() => null);
            if (originalMessage) {
                await originalMessage.reply({
                    content: '**Thread Closed**\n> This thread has been closed.',
                });
            }
        } catch (error) {
            console.error('Error handling thread deletion:', error);
        }
    }
};
