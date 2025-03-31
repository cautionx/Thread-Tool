const { Events, PermissionFlagsBits } = require('discord.js');
const badWords = require('../../monitor/badWords'); 

const containsBadWords = (messageContent, badWordsList) => {
    return badWordsList.some(badWord => {
        const pattern = new RegExp(`\\b${badWord}\\b`, 'i');
        return pattern.test(messageContent);
    });
};

module.exports = {
    name: Events.MessageCreate,
    async execute(message) {
        if (message.author.bot) return;

        // Permission checks
        const requiredPermissions = [PermissionFlagsBits.ManageMessages, PermissionFlagsBits.SendMessages];
        const botPermissions = message.guild.members.me.permissions;

        const missingPermissions = requiredPermissions.filter(perm => !botPermissions.has(perm));

        if (missingPermissions.length > 0) return; // Ignore and don't proceed if permissions are missing

        if (message.channel.isThread()) {
            const messageContent = message.content.toLowerCase();

            if (containsBadWords(messageContent, badWords)) {
                await message.delete().catch(() => {}); // Ignore errors silently if message deletion fails
                await message.author.send({
                    content: `**Message Removed**\n> Your message was removed by our built in Moderation System for containing inappropriate content.`,
                }).catch(() => {}); // Ignore errors silently if DM fails
            }
        }
    },
};
