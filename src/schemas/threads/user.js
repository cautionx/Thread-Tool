const mongoose = require('mongoose');

const userThreadSchema = new mongoose.Schema({
    userId: {
        type: String,
        required: true,
        unique: true 
    },
    threadId: {
        type: String,
        required: true,
    },
    guildId: {
        type: String,
        required: true,
    },
}, { timestamps: true });

module.exports = mongoose.model('UserThreads', userThreadSchema);
