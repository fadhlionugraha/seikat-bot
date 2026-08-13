const {
    EmbedBuilder
} = require('discord.js');

const {
    getTotalProfiles,
    getStatusStatistics,
    getNewProfilesThisMonth,
    getMonthlyGrowth,
    getLatestProfiles
} = require('../services/alumniService');


module.exports = {

    name: 'dashboard',

    description:
        'Menampilkan dashboard monitoring alumni',

    async execute(interaction) {

        await interaction.deferReply();

        try {

            // ====================================
            // AMBIL DATA
            // ====================================

            const [
                total,
                status,
                newUsers,
                growth,
                latestUsers
            ] = await Promise.all([

                getTotalProfiles(),

                getStatusStatistics(),

                getNewProfilesThisMonth(),

                getMonthlyGrowth(6),

                getLatestProfiles(5)

            ]);


            // ====================================
            // BULAN SEKARANG
            // ====================================

            const now = new Date();

            const currentMonth =
                `${now.getFullYear()}-` +
                `${String(
                    now.getMonth() + 1
                ).padStart(2, '0')}`;


            // ====================================
            // PERTUMBUHAN BULAN INI
            // ====================================

            const currentGrowth =
                growth[currentMonth] || {
                    total: 0,
                    generations: {}
                };


            // ====================================
            // ANGKATAN USER BARU
            // ====================================

            const generationText =
                Object.entries(
                    currentGrowth.generations
                )
                .sort(
                    (a, b) => b[1] - a[1]
                )
                .slice(0, 5)
                .map(
                    ([generation, count]) =>
                        `🎓 ${generation}: **${count}**`
                )
                .join('\n') ||
                'Tidak ada data';


            // ====================================
            // USER TERBARU
            // ====================================

            const latestText =
                latestUsers
                    .map(
                        (user, index) =>
                            `**${index + 1}. ${user.full_name || '-'}**\n` +
                            `\`${user.member_id || '-'}\` • ` +
                            `${user.generation || 'Tidak diketahui'}\n` +
                            `Status: ${user.account_status || '-'}`
                    )
                    .join('\n\n') ||
                'Tidak ada data';


            // ====================================
            // WAKTU INDONESIA
            // ====================================

            const updateTime =
                now.toLocaleString(
                    'id-ID',
                    {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                        timeZone: 'Asia/Jakarta'
                    }
                );


            // ====================================
            // EMBED
            // ====================================

            const embed =
                new EmbedBuilder()
                    .setTitle(
                        '📊 DASHBOARD MONITORING ALUMNI'
                    )
                    .setDescription(
                        'Ringkasan kondisi data alumni saat ini.'
                    )
                    .addFields(

                        {
                            name: '👥 TOTAL PROFIL',
                            value:
                                `**${total}**`,
                            inline: true
                        },

                        {
                            name: '🟢 ACTIVE',
                            value:
                                `**${status.Active || 0}**`,
                            inline: true
                        },

                        {
                            name: '🟡 BELUM VERIFIKASI',
                            value:
                                `**${status.Pending || 0}**`,
                            inline: true
                        },

                        {
                            name: '🟠 ON-HOLD',
                            value:
                                `**${status['On-Hold'] || 0}**`,
                            inline: true
                        },

                        {
                            name: '🆕 USER BARU BULAN INI',
                            value:
                                `**${newUsers.length}**`,
                            inline: true
                        },

                        {
                            name: '📈 PERTUMBUHAN BULAN INI',
                            value:
                                `**${currentGrowth.total}** user`,
                            inline: true
                        },

                        {
                            name: '🎓 ANGKATAN USER BARU',
                            value:
                                generationText
                        },

                        {
                            name: '🆕 USER TERBARU',
                            value:
                                latestText
                        }

                    )
                    .setFooter({
                        text:
                            `Update: ${updateTime} WIB`
                    })
                    .setTimestamp();


            await interaction.editReply({
                embeds: [embed]
            });


        } catch (error) {

            console.error(
                'ERROR /dashboard:',
                error
            );

            await interaction.editReply(
                '❌ Terjadi kesalahan saat mengambil data dashboard.'
            );
        }
    }
};