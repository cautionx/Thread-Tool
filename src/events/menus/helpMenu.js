const { Events, ButtonBuilder, EmbedBuilder, ButtonStyle, ActionRowBuilder, StringSelectMenuBuilder, MessageFlags } = require('discord.js');

module.exports = {
    name: Events.InteractionCreate,
    async execute(interaction) {
        if (interaction.isStringSelectMenu() && interaction.customId === 'threadtool_helpmenu') {
            // Check if the user who triggered the interaction is the same as the one who invoked the /help command
            const originalUser = interaction.message.interaction?.user;
            if (originalUser && interaction.user.id !== originalUser.id) {
                return;
            }

            const selectedValue = interaction.values[0];
            const responseEmbed1 = new EmbedBuilder()
                .setColor('Yellow');
            const responseEmbed2 = new EmbedBuilder()
                .setColor('Yellow'); // Consistent color
            const responseEmbed3 = new EmbedBuilder()
                .setColor('Yellow'); // Consistent color
            const responseEmbed4 = new EmbedBuilder()
                .setColor('Yellow'); // Consistent color

            switch (selectedValue) {
                case 'threadtool_commands':
                    responseEmbed1.setTitle('Thread Tool Thread Commands')
                    .setURL('https://thread-tool.gitbook.io/thread-tool-docs/commands/thread-management')
                        .setDescription(
                            '`/thread channel set` - Channel where automatic threads should be created.\n' +
                            '`/thread channel remove` - Remove the channel for automatic thread creation.\n' +
                            '`/thread roles add` - Add roles that can manage threads.\n' +
                            '`/thread roles list` - List roles that can manage threads.\n' +
                            '`/thread roles remove` - Remove roles that can manage threads.\n' +
                            '`/thread archive` - Archive a specific thread.\n' +
                            '`/thread lock` - Lock a specific thread.\n' +
                            '`/thread unlock` - Unlock a specific thread.\n' +
                            '`/thread delete` - Delete a specific thread.\n' +
                            '`/threads self delete` - Deletes all threads that belong to you.\n' +
                            '`/threads view` - Shows all active threads in server.'
                        )
                        responseEmbed4.setTitle('Thread Tool Moderation Commands')
                        .setURL('https://thread-tool.gitbook.io/thread-tool-docs/thread-moderation')
                        .setDescription(
                            '`/purge messages non-thread` - Purge messages that aren\'t starting threads.\n' +
                            '`/purge messages in-thread` - Purge messages in a thread '
                        );
                    responseEmbed2.setTitle('Thread Tool Public Commands')
                        .setDescription(
                            '`/invite` - Add the bot to your server.\n' +
                            '`/vote` - Upvote the bot on top.gg\n' +
                            '`/support` - Get link to bot support server.' 
                        )
                    break;
                case 'threadtool_faq':
                    responseEmbed3.setTitle('Thread Tool Frequently Asked Questions')
                    .addFields(
                        { name: 'What are automatic thread discussions?', value: 'Automatic threads keep your server neat and structured. Every time someone sends a message in a discussion channel, a new thread is automatically created for that topic.' },
                        { name: 'How do I keep my threads/non-thread channels tidy?', value: 'For the channel where automatic threads are crated use </purge messages non-thread:1357369893305061659> which will delete all messages which dont start threads. For your threads use </purge messages in-thread:1357369893305061659> which will delete all normal messages within your thread.' },
                        { name: 'Can I open more than 1 thread?', value: 'The answer is No, you can\'t open more than one thread, you can use </threads self delete:1356371142046253056> which will delete all your open threads, if it\'s not visable to you or the bot hasn\'t picked up on thread closure.' }
                    )
                    break;
                    
                case 'threadtool_ss':
                    const returnButton = new ButtonBuilder()
                    .setCustomId('threadtool_helpmenu_return')
                    .setLabel('Return')
                    .setEmoji('1357371255208280084')
                    .setStyle(ButtonStyle.Primary);
    
                const buttonRow = new ActionRowBuilder()
                    .addComponents(returnButton);

                    await interaction.update({
                        content: 'https://discord.com/invite/VCBWYwACgX',
                        embeds: [],
                        components: [buttonRow],
                    });
                    return; // Ensure the function exits after this update
                // Add more cases for other select menu options
            }

            const returnButton = new ButtonBuilder()
                .setCustomId('threadtool_helpmenu_return')
                .setLabel('Return')
                .setEmoji('1357371255208280084')
                .setStyle(ButtonStyle.Primary);

            const buttonRow = new ActionRowBuilder()
                .addComponents(returnButton);

            const embedsToSend = [];
            if (responseEmbed1.data.title || responseEmbed1.data.description) embedsToSend.push(responseEmbed1);
            if (responseEmbed4.data.title || responseEmbed4.data.description) embedsToSend.push(responseEmbed4);
            if (responseEmbed2.data.title || responseEmbed2.data.description) embedsToSend.push(responseEmbed2);
            if (responseEmbed3.data.title || responseEmbed3.data.description) embedsToSend.push(responseEmbed3);

            await interaction.update({
                content: null,
                embeds: embedsToSend,
                components: [buttonRow],
            });
        } else if (interaction.isButton() && interaction.customId === 'threadtool_helpmenu_return') {
            // Check if the user who triggered the interaction is the same as the one who invoked the /help command
            const originalUser = interaction.message.interaction?.user;
            if (originalUser && interaction.user.id !== originalUser.id) {
                return;
            }

            // Re-send the original help menu (without the initial embed in the update)
            const helpmenu = new StringSelectMenuBuilder()
                .setCustomId('threadtool_helpmenu')
                .setPlaceholder('Select what you need help with')
                .addOptions(
                    {
                        label: 'Commands',
                        emoji: '1357774674762928271',
                        description: 'Thread Tool\'s Command List',
                        value: 'threadtool_commands',
                    },
                    {
                        label: 'FAQ',
                        emoji: '1357774708648575016',
                        description: 'Thread Tool\'s Frequently Asked Questions',
                        value: 'threadtool_faq',
                    },
                    {
                        label: 'Support Server',
                        emoji: '1357774523138707677',
                        description: 'Thread Tool\'s Support Server',
                        value: 'threadtool_ss',
                    },
                    // Add other menu options here if you have them
                );

            const row = new ActionRowBuilder()
                .addComponents(helpmenu);

            const embed = new EmbedBuilder()
                .setColor('Yellow')
                .setTitle('Thread Tool Help Menu')
                .setURL('https://thread-tool.gitbook.io/thread-tool-docs')
                .setDescription('Thread Tool is the only bot you\'ll ever need! Explore its features and set the best thread discussion system for your server!')
                .addFields(
                    { name: '<:threadtool_cmds:1357774674762928271> Commands', value: '> Browse through Thread Tool\'s commands list and find new utilities!' },
                    { name: '<:threadtool_faq:1357774708648575016> FAQ', value: '> Solutions for the most frequent questions our users have when implementing the bot on their server.' }
                )

            await interaction.update({
                content: '',
                embeds: [embed],
                components: [row],
            });
        }
    },
};
