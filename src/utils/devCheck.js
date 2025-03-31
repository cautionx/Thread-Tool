const config = require('../../config');

const isDeveloper = (userId) => {
    return config.developer.includes(userId); // Check if the user is a developer
};

const devCheck = (command, userId) => {
    if (command.developer && !isDeveloper(userId)) {
        return false; // Return false if the user is not a developer
    }
    return true; // Return true if the user has access
};

module.exports = devCheck;
