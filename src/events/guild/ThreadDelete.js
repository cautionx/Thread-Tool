const { Events } = require('discord.js');
const UserThreads = require('../../schemas/threads/user');

module.exports = {
    name: Events.ThreadDelete,
    async execute(thread) {
        // Check if the thread is deleted
        const userThread = await UserThreads.findOne({ threadId: thread.id });

        if (userThread) {
            // Remove the user's thread record from the database
            await UserThreads.deleteOne({ threadId: thread.id });
        }
    },
};
