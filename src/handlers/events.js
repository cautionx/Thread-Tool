const fs = require('fs');
const colors = require('@colors/colors');
const figures = require('figures'); // Import figures

function loadEvents(client) {
    const folders = fs.readdirSync('./src/events');

    for (const folder of folders) {
        const files = fs
            .readdirSync(`./src/events/${folder}`)
            .filter((file) => file.endsWith('.js'));

        for (const file of files) {
            const event = require(`../events/${folder}/${file}`);

            if (event.rest) {
                if (event.once)
                    client.rest.once(event.name, (...args) => event.execute(...args, client));
                else
                    client.rest.on(event.name, (...args) => event.execute(...args, client));
            } else {
                if (event.once)
                    client.once(event.name, (...args) => event.execute(...args, client));
                else
                    client.on(event.name, (...args) => event.execute(...args, client));
            }
            
            // Use figures for a pointer in the log output
            console.log(`${figures.pointer}${figures.pointer} ${file.split('.')[0]}`.brightGreen);
        }
    }
}

module.exports = { loadEvents };
