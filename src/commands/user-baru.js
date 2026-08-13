const {
    EmbedBuilder
} = require('discord.js');

const {
    getNewProfilesThisMonth
} = require('../services/alumniService');

module.exports = {

    name: 'user-baru',

    description:
        'Menampilkan user baru bulan ini',

    async execute(interaction) {

        await interaction.deferReply();

        try {

            const users =
                await getNewProfilesThisMonth();

            const now = new Date();

            const monthName =
                now.toLocaleString(
                    'id-ID',
                    {
                        month: 'long',
                        year: 'numeric',
                        timeZone: 'Asia/Jakarta'
                    }
                );

            if (users.length === 0) {

                await interaction.editReply(
                    `🆕 **USER BARU — ${monthName}**\n\n` +
                    `Tidak ada user baru bulan ini.`
                );

                return;
            }

            const lines = users.map(
                (user, index) => {

                    return (
                        `**${index + 1}. ${user.full_name || '-'}**\n` +
                        `ID: \`${user.member_id || '-'}\`\n` +
                        `Angkatan: **${user.generation || 'Tidak diketahui'}**\n`
                    );
                }
            );

            const embed =
                new EmbedBuilder()
                    .setTitle(
                        `🆕 User Baru — ${monthName}`
                    )
                    .setDescription(
                        `Total user baru: **${users.length}**\n\n` +
                        lines.join('\n')
                    )
                    .setTimestamp();

            await interaction.editReply({
                embeds: [embed]
            });

        } catch (error) {

            console.error(
                'ERROR /user-baru:',
                error
            );

            await interaction.editReply(
                '❌ Gagal mengambil data user baru.'
            );
        }
    }
};