const { PermissionFlagsBits, MessageFlags } = require('discord.js');

module.exports = async (interaction, command) => {
    const requiredUserPermissions = command.userPerms || [];
    const requiredClientPermissions = command.clientPerms || [];

    const missingUserPerms = [];
    const missingClientPerms = [];

    if (requiredUserPermissions.length > 0) {
        requiredUserPermissions.forEach(perm => {
            if (!interaction.member.permissions.has(PermissionFlagsBits[perm])) {
                missingUserPerms.push(perm);
            }
        });
    }

    if (requiredClientPermissions.length > 0) {
        requiredClientPermissions.forEach(perm => {
            if (!interaction.guild.me.permissions.has(PermissionFlagsBits[perm])) {
                missingClientPerms.push(perm);
            }
        });
    }

    if (missingUserPerms.length > 0) {
        await interaction.reply({
            content: `You are missing the following permissions to run this command: \`${missingUserPerms.join(', ')}\`.`,
            flags: MessageFlags.Ephemeral
        });
        return false;
    }

    if (missingClientPerms.length > 0) {
        await interaction.reply({
            content: `I am missing the following permissions to run this command: \`${missingClientPerms.join(', ')}\`.`,
            flags: MessageFlags.Ephemeral
        });
        return false;
    }

    return true; 
};
