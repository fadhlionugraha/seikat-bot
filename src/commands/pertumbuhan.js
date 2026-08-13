const {
    getMonthlyGrowth
} = require('../services/alumniService');

const {
    formatNumber,
    formatMonth
} = require('../utils/formatter');

module.exports = {

    name: 'pertumbuhan',

    description:
        'Menampilkan pertumbuhan alumni',

    async execute(interaction) {

        await interaction.deferReply();

        try {

            const data =
                await getMonthlyGrowth(6);

            let message =
                '📈 **PERTUMBUHAN USER**\n\n';

            for (const [month, value]
                of Object.entries(data)) {

                message +=
                    `**${formatMonth(month)}**\n`;

                message +=
                    `👥 Total: **${
                        formatNumber(
                            value.total
                        )
                    }**\n`;

                const generations =
                    Object.entries(
                        value.generations
                    );

                if (
                    generations.length > 0
                ) {

                    message +=
                        '🎓 Angkatan:\n';

                    for (
                        const [
                            generation,
                            total
                        ] of generations
                    ) {

                        message +=
                            `• ${generation}: ${
                                formatNumber(total)
                            }\n`;
                    }
                }

                message += '\n';
            }

            await interaction.editReply(
                message
            );

        } catch (error) {

            console.error(
                '[Pertumbuhan] ERROR:',
                error
            );

            await interaction.editReply(
                '❌ Gagal mengambil data pertumbuhan.'
            );
        }
    }
};