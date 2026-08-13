const {
    SlashCommandBuilder,
    EmbedBuilder
} = require('discord.js');

const {
    getActivityLogStatistics
} = require('../services/logService');


module.exports = {

    data:
        new SlashCommandBuilder()

            .setName('log-stat')

            .setDescription(
                'Menampilkan statistik aktivitas sistem'
            )

            .addStringOption(option =>

                option
                    .setName('periode')

                    .setDescription(
                        'Periode statistik aktivitas'
                    )

                    .setRequired(false)

                    .addChoices(

                        {
                            name: 'Hari ini',
                            value: 'hari'
                        },

                        {
                            name: '7 Hari Terakhir',
                            value: 'minggu'
                        },

                        {
                            name: 'Bulan Ini',
                            value: 'bulan'
                        },

                        {
                            name: 'Semua',
                            value: 'semua'
                        }

                    )

            ),


    async execute(interaction) {

        // ========================================
        // CEK ADMIN
        // ========================================

        const isAdmin =
            interaction.member.roles.cache.some(
                role =>
                    role.name.toLowerCase() ===
                    'admin'
            );


        if (!isAdmin) {

            return interaction.reply({

                content:
                    '❌ Command ini hanya dapat digunakan oleh admin.',

                flags: 64

            });

        }


        // ========================================
        // DEFER
        // ========================================

        await interaction.deferReply({

            flags: 64

        });


        try {

            // ====================================
            // PERIODE
            // ====================================

            const period =
                interaction.options
                    .getString(
                        'periode'
                    ) ||
                'bulan';


            // ====================================
            // AMBIL STATISTIK
            // ====================================

            const result =
                await getActivityLogStatistics(
                    period
                );


            // ====================================
            // NAMA PERIODE
            // ====================================

            const periodName = {

                hari:
                    'Hari Ini',

                minggu:
                    '7 Hari Terakhir',

                bulan:
                    'Bulan Ini',

                semua:
                    'Seluruh Riwayat'

            }[period];


            // ====================================
            // ACTION STATISTICS
            // ====================================

            let actionText =
                'Tidak ada aktivitas.';


            if (
                result.actions.length
            ) {

                actionText =
                    result.actions

                        .slice(0, 10)

                        .map(
                            ([action, count], index) =>

                                `${index + 1}. ` +
                                `**${action}** — ` +
                                `**${count}**`
                        )

                        .join('\n');

            }


            // ====================================
            // ACTION TERBANYAK
            // ====================================

            let mostActiveText =
                'Tidak ada data.';


            if (
                result.mostActiveAction
            ) {

                const [
                    action,
                    count
                ] =
                    result.mostActiveAction;


                mostActiveText =
                    `**${action}** ` +
                    `(${count} aktivitas)`;

            }


            // ====================================
            // EMBED
            // ====================================

            const embed =
                new EmbedBuilder()

                    .setTitle(
                        '📊 STATISTIK ACTIVITY LOG'
                    )

                    .setDescription(
                        `Periode: **${periodName}**`
                    )

                    .addFields(

                        {
                            name:
                                '📋 TOTAL AKTIVITAS',

                            value:
                                `**${result.totalActivities}**`,

                            inline: true
                        },

                        {
                            name:
                                '👥 USER AKTIF',

                            value:
                                `**${result.totalUsers}**`,

                            inline: true
                        },

                        {
                            name:
                                '🔥 AKTIVITAS TERBANYAK',

                            value:
                                mostActiveText,

                            inline: true
                        },

                        {
                            name:
                                '⚙️ AKTIVITAS BERDASARKAN ACTION',

                            value:
                                actionText

                        }

                    )

                    .setFooter({

                        text:
                            'Data bersumber dari activity_logs Supabase'

                    })

                    .setTimestamp();


            // ====================================
            // KIRIM
            // ====================================

            await interaction.editReply({

                embeds: [
                    embed
                ]

            });


        } catch (error) {

            console.error(
                'ERROR /log-stat:',
                error
            );


            await interaction.editReply({

                content:
                    '❌ Terjadi kesalahan saat mengambil statistik activity log.',

                embeds: []

            });

        }

    }

};