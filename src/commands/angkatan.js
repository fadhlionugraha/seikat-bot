const {
    EmbedBuilder
} = require('discord.js');

const {
    getGenerationStatistics
} = require('../services/alumniService');

module.exports = {

    name: 'angkatan',

    description:
        'Menampilkan statistik alumni berdasarkan angkatan',

    async execute(interaction) {

        await interaction.deferReply();

        try {

            const statistics =
                await getGenerationStatistics();

            const entries =
                Object.entries(statistics)
                    .sort(
                        (a, b) => b[1] - a[1]
                    );

            if (entries.length === 0) {

                await interaction.editReply(
                    '❌ Tidak ada data angkatan.'
                );

                return;
            }

            const text =
                entries
                    .map(
                        ([generation, total]) =>
                            `🎓 **${generation}** — ${total} user`
                    )
                    .join('\n');

            const embed =
                new EmbedBuilder()
                    .setTitle(
                        '🎓 STATISTIK ALUMNI BERDASARKAN ANGKATAN'
                    )
                    .setDescription(text)
                    .setTimestamp();

            await interaction.editReply({
                embeds: [embed]
            });

        } catch (error) {

            console.error(
                'ERROR /angkatan:',
                error
            );

            await interaction.editReply(
                '❌ Gagal mengambil statistik angkatan.'
            );
        }
    }
};