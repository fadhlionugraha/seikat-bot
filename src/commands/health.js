const {
    SlashCommandBuilder,
    EmbedBuilder
} = require('discord.js');

const {
    checkSupabase,
    getProfilesCount,
    getActivityLogsCount
} = require('../services/healthService');


module.exports = {

    // ========================================
    // SLASH COMMAND
    // ========================================

    data:

        new SlashCommandBuilder()

            .setName('health')

            .setDescription(
                'Memeriksa kesehatan bot dan Supabase'
            ),


    // ========================================
    // EXECUTE
    // ========================================

    async execute(interaction) {

        await interaction.deferReply();


        try {

            // ====================================
            // CEK SUPABASE
            // ====================================

            const connection =
                await checkSupabase();


            // ====================================
            // JIKA SUPABASE ERROR
            // ====================================

            if (
                connection.status !== 'ok'
            ) {

                const embed =
                    new EmbedBuilder()

                        .setTitle(
                            '🏥 SYSTEM HEALTH'
                        )

                        .setDescription(
                            'Hasil pemeriksaan kesehatan sistem.'
                        )

                        .addFields(

                            {
                                name:
                                    '🤖 Discord Bot',

                                value:
                                    '🟢 Online',

                                inline: true
                            },

                            {
                                name:
                                    '🗄️ Supabase',

                                value:
                                    '🔴 Connection Error',

                                inline: true
                            },

                            {
                                name:
                                    '❌ Error',

                                value:
                                    connection.message ||
                                    'Tidak dapat terhubung ke Supabase.'
                            }

                        )

                        .setTimestamp();


                return interaction.editReply({

                    embeds: [
                        embed
                    ]

                });

            }


            // ====================================
            // AMBIL JUMLAH DATA
            // ====================================

            const [
                profiles,
                activityLogs
            ] = await Promise.all([

                getProfilesCount(),

                getActivityLogsCount()

            ]);


            // ====================================
            // RESPONSE TIME
            // ====================================

            const responseTime =
                connection.responseTime;


            let responseStatus;


            if (
                responseTime < 500
            ) {

                responseStatus =
                    '🟢 Excellent';

            }

            else if (
                responseTime < 1000
            ) {

                responseStatus =
                    '🟡 Normal';

            }

            else if (
                responseTime < 2000
            ) {

                responseStatus =
                    '🟠 Slow';

            }

            else {

                responseStatus =
                    '🔴 Very Slow';

            }


            // ====================================
            // UPTIME
            // ====================================

            const uptime =
                Math.floor(
                    process.uptime()
                );


            const hours =
                Math.floor(
                    uptime / 3600
                );


            const minutes =
                Math.floor(
                    (uptime % 3600) / 60
                );


            const seconds =
                uptime % 60;


            // ====================================
            // WAKTU INDONESIA
            // ====================================

            const checkedAt =
                new Date()
                    .toLocaleString(
                        'id-ID',
                        {
                            dateStyle:
                                'medium',

                            timeStyle:
                                'short',

                            timeZone:
                                'Asia/Jakarta'
                        }
                    );


            // ====================================
            // EMBED
            // ====================================

            const embed =
                new EmbedBuilder()

                    .setTitle(
                        '🏥 SYSTEM HEALTH'
                    )

                    .setDescription(
                        'Hasil pemeriksaan kesehatan bot dan database.'
                    )

                    // --------------------------------
                    // STATUS
                    // --------------------------------

                    .addFields(

                        {
                            name:
                                '🤖 DISCORD BOT',

                            value:
                                '🟢 Online',

                            inline: true
                        },

                        {
                            name:
                                '🗄️ SUPABASE',

                            value:
                                '🟢 Connected',

                            inline: true
                        },

                        {
                            name:
                                '📊 DATABASE',

                            value:
                                '🟢 Reachable',

                            inline: true
                        }

                    )

                    // --------------------------------
                    // DATA
                    // --------------------------------

                    .addFields(

                        {
                            name:
                                '👥 PROFILES',

                            value:
                                `**${profiles.toLocaleString('id-ID')}** records`,

                            inline: true
                        },

                        {
                            name:
                                '📋 ACTIVITY LOGS',

                            value:
                                `**${activityLogs.toLocaleString('id-ID')}** records`,

                            inline: true
                        },

                        {
                            name:
                                '⚡ RESPONSE TIME',

                            value:
                                `**${responseTime} ms**\n${responseStatus}`,

                            inline: true
                        }

                    )

                    // --------------------------------
                    // UPTIME
                    // --------------------------------

                    .addFields({

                        name:
                            '⏱️ BOT UPTIME',

                        value:
                            `**${hours}h ${minutes}m ${seconds}s**`,

                        inline: true

                    })

                    // --------------------------------
                    // CHECK TIME
                    // --------------------------------

                    .setFooter({

                        text:
                            `Last check: ${checkedAt} WIB`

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
                '[Health] ERROR:',
                error
            );


            await interaction.editReply({

                content:
                    '🔴 **SYSTEM HEALTH ERROR**\n\n' +
                    'Terjadi kesalahan saat memeriksa kondisi sistem.',

                embeds: []

            });

        }

    }

};