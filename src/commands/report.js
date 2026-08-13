const {
    SlashCommandBuilder,
    EmbedBuilder
} = require('discord.js');

const {
    getAlumniReport
} = require('../services/reportService');


module.exports = {

    data:
        new SlashCommandBuilder()

            .setName('report')

            .setDescription(
                'Menampilkan laporan statistik alumni'
            ),


    async execute(interaction) {

        // ====================================
        // CEK ADMIN
        // ====================================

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


        await interaction.deferReply({
            flags: 64
        });


        try {

            // =================================
            // AMBIL REPORT
            // =================================

            const report =
                await getAlumniReport();


            // =================================
            // STATUS
            // =================================

            const statusEntries =
                Object.entries(
                    report.status
                );


            let statusText =
                'Tidak ada data.';


            if (
                statusEntries.length
            ) {

                statusText =
                    statusEntries

                        .sort(
                            (a, b) =>
                                b[1] - a[1]
                        )

                        .map(
                            ([status, count]) => {

                                let emoji =
                                    '⚪';

                                if (
                                    status ===
                                    'Active'
                                ) {

                                    emoji =
                                        '🟢';

                                }

                                else if (
                                    status ===
                                    'Pending'
                                ) {

                                    emoji =
                                        '🟡';

                                }

                                else if (
                                    status ===
                                    'On-Hold'
                                ) {

                                    emoji =
                                        '🟠';

                                }


                                return (
                                    `${emoji} **${status}**: ` +
                                    `**${count.toLocaleString('id-ID')}**`
                                );

                            }
                        )

                        .join('\n');

            }


            // =================================
            // ANGKATAN
            // =================================

            let generationText =
                'Tidak ada data.';


            if (
                report.generations.length
            ) {

                generationText =
                    report.generations

                        .slice(0, 10)

                        .map(
                            ([generation, count], index) =>
                                `${index + 1}. **${generation}** — ` +
                                `${count.toLocaleString('id-ID')} alumni`
                        )

                        .join('\n');

            }


            // =================================
            // VALIDASI
            // =================================

            const statusValid =
                report.statusTotal ===
                report.total;


            const generationValid =
                report.generationTotal ===
                report.total;


            // =================================
            // BULAN REPORT
            // =================================

            const reportMonth =
                new Date()
                    .toLocaleString(
                        'id-ID',
                        {
                            month: 'long',
                            year: 'numeric',
                            timeZone:
                                'Asia/Jakarta'
                        }
                    );


            // =================================
            // EMBED
            // =================================

            const embed =
                new EmbedBuilder()

                    .setTitle(
                        '📊 ALUMNI REPORT'
                    )

                    .setDescription(
                        `Data aktual dari tabel **profiles** · ${reportMonth}`
                    )


                    // --------------------------------
                    // TOTAL
                    // --------------------------------

                    .addFields({

                        name:
                            '👥 TOTAL ALUMNI',

                        value:
                            `**${report.total.toLocaleString('id-ID')}**`,

                        inline: true

                    })


                    // --------------------------------
                    // USER BARU
                    // --------------------------------

                    .addFields({

                        name:
                            '🆕 USER BARU BULAN INI',

                        value:
                            `**${report.newThisMonth.toLocaleString('id-ID')}**`,

                        inline: true

                    })


                    // --------------------------------
                    // STATUS
                    // --------------------------------

                    .addFields({

                        name:
                            '📌 STATUS ALUMNI',

                        value:
                            statusText

                    })


                    // --------------------------------
                    // GENERATION
                    // --------------------------------

                    .addFields({

                        name:
                            '🎓 DISTRIBUSI ANGKATAN',

                        value:
                            generationText

                    })


                    // --------------------------------
                    // VALIDASI
                    // --------------------------------

                    .addFields({
                        name: '📋 Kelengkapan Profil',
                        value:
                            `**Lengkap:** ${report.profileCompleteness.Lengkap}\n` +
                            `**Belum Lengkap:** ${report.profileCompleteness['Belum Lengkap']}\n` +
                            `**Persentase:** ${report.profileCompletenessPercentage.toFixed(2)}%`,
                        inline: true
                    })


                    .setFooter({

                        text:
                            'Source: Supabase · public.profiles'

                    })

                    .setTimestamp();


            await interaction.editReply({

                embeds: [
                    embed
                ]

            });


        } catch (error) {

            console.error(
                'ERROR /report:',
                error
            );


            await interaction.editReply({

                content:
                    '❌ Gagal mengambil data report dari Supabase.',

                embeds: []

            });

        }

    }

};