const { ActionRowBuilder, ButtonStyle, ButtonBuilder, MessageFlags } = require("discord.js");

const createPaginationButtons = (currentPage, totalPages) => {
    return new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId('prev')
            .setEmoji('1355734490579865670')
            .setStyle(ButtonStyle.Secondary)
            .setDisabled(currentPage === 0),
        new ButtonBuilder()
            .setCustomId('page')
            .setLabel(`${currentPage + 1}/${totalPages}`)
            .setStyle(ButtonStyle.Success)
            .setDisabled(true),
        new ButtonBuilder()
            .setCustomId('next')
            .setEmoji('1355734563057434772')
            .setStyle(ButtonStyle.Secondary)
            .setDisabled(currentPage === totalPages - 1)
    );
};

const handlePagination = async (interaction, pages) => {
    let currentPage = 0;

    // Defer the reply to avoid the InteractionAlreadyReplied error
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });

    // Send the first page and the pagination buttons
    await interaction.editReply({
        embeds: [pages[currentPage]],
        components: [createPaginationButtons(currentPage, pages.length)],
    });

    // Start listening for button interactions
    const collector = interaction.channel.createMessageComponentCollector({
        filter: i => i.user.id === interaction.user.id,
        time: 60000, // Optional timeout for the pagination
    });

    collector.on('collect', async (i) => {
        if (i.customId === 'prev') {
            currentPage = Math.max(currentPage - 1, 0);
        } else if (i.customId === 'next') {
            currentPage = Math.min(currentPage + 1, pages.length - 1);
        }

        // Update the message with the new page and updated buttons
        await i.update({
            embeds: [pages[currentPage]],
            components: [createPaginationButtons(currentPage, pages.length)],
        });
    });
};

module.exports = handlePagination;
