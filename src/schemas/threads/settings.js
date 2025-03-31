const mongoose = require('mongoose');

const threadSettingsSchema = new mongoose.Schema({
    guildId: {
        type: String,
        required: true,
        unique: true,
    },
    channelId: {
        type: String,
        required: true,
    },
    allowedRoles: {
        type: [String], // Storing multiple role IDs as an array
        required: true,
        default: [], // Default to an empty array
    }
}, { collection: 'threadSettings' });

module.exports = mongoose.model('ThreadSettings', threadSettingsSchema);
