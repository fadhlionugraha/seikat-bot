const {
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle
} = require('discord.js');

const {
    getPendingProfilesList
} = require('../services/alumniService');

module.exports = {

    name: 'pending',

    description:
        'Menampilkan alumni yang belum diverifikasi',

    async execute(interaction) {

        await interaction.deferReply();

        try {

            // ========================================
            // AMBIL DATA
            // ========================================

            const profiles =
                await getPendingProfilesList();


            // ========================================
            // JIKA TIDAK ADA DATA
            // ========================================

            if (!profiles || profiles.length === 0) {

                const embed =
                    new EmbedBuilder()
                        .setTitle(
                            '📋 ALUMNI BELUM DIVERIFIKASI'
                        )
                        .setDescription(
                            'Tidak ada alumni yang menunggu verifikasi.'
                        )
                        .setTimestamp();

                await interaction.editReply({
                    embeds: [embed]
                });

                return;
            }


            // ========================================
            // KONFIGURASI PAGINATION
            // ========================================

            const pageSize = 10;

            let currentPage = 0;

            const totalPages =
                Math.ceil(
                    profiles.length / pageSize
                );


            // ========================================
            // FUNGSI MEMBUAT EMBED
            // ========================================

            function createEmbed(page) {

                const start =
                    page * pageSize;

                const end =
                    Math.min(
                        start + pageSize,
                        profiles.length
                    );

                const pageProfiles =
                    profiles.slice(
                        start,
                        end
                    );


                let description = '';


                pageProfiles.forEach(
                    (profile, index) => {

                        const date =
                            profile.created_at
                                ? new Date(
                                    profile.created_at
                                ).toLocaleDateString(
                                    'id-ID',
                                    {
                                        day: '2-digit',
                                        month: 'long',
                                        year: 'numeric',
                                        timeZone: 'Asia/Jakarta'
                                    }
                                )
                                : '-';


                        description +=
                            `**${start + index + 1}. ${profile.full_name || '-'}**\n`;

                        description +=
                            `🆔 \`${profile.member_id || '-'}\`\n`;

                        description +=
                            `🎓 ${profile.generation || 'Tidak diketahui'}\n`;

                        description +=
                            `📅 Terdaftar: ${date}\n\n`;

                    }
                );


                const embed =
                    new EmbedBuilder()
                        .setTitle(
                            '📋 ALUMNI BELUM DIVERIFIKASI'
                        )
                        .setDescription(
                            description
                        )
                        .setFooter({
                            text:
                                `Halaman ${page + 1}/${totalPages} • ` +
                                `Menampilkan ${start + 1}-${end} dari ${profiles.length} alumni`
                        })
                        .setTimestamp();


                return embed;

            }


            // ========================================
            // FUNGSI MEMBUAT BUTTON
            // ========================================

            function createButtons(page) {

                const previousButton =
                    new ButtonBuilder()
                        .setCustomId(
                            'pending_previous'
                        )
                        .setLabel(
                            'Previous'
                        )
                        .setEmoji('◀️')
                        .setStyle(
                            ButtonStyle.Secondary
                        )
                        .setDisabled(
                            page === 0
                        );


                const nextButton =
                    new ButtonBuilder()
                        .setCustomId(
                            'pending_next'
                        )
                        .setLabel(
                            'Next'
                        )
                        .setEmoji('▶️')
                        .setStyle(
                            ButtonStyle.Primary
                        )
                        .setDisabled(
                            page >= totalPages - 1
                        );


                return new ActionRowBuilder()
                    .addComponents(
                        previousButton,
                        nextButton
                    );

            }


            // ========================================
            // KIRIM HALAMAN PERTAMA
            // ========================================

            await interaction.editReply({

                embeds: [
                    createEmbed(currentPage)
                ],

                components: [
                    createButtons(currentPage)
                ]

            });


            // ========================================
            // COLLECTOR
            // ========================================

            const message =
                await interaction.fetchReply();


            const collector =
                message.createMessageComponentCollector({
                    time: 5 * 60 * 1000
                });


            collector.on(
                'collect',
                async buttonInteraction => {

                    // ====================================
                    // HANYA PEMBUAT COMMAND
                    // ====================================

                    if (
                        buttonInteraction.user.id !==
                        interaction.user.id
                    ) {

                        await buttonInteraction.reply({

                            content:
                                '❌ Hanya administrator yang menjalankan command ini yang dapat menggunakan tombol.',

                            ephemeral: true

                        });

                        return;
                    }


                    // ====================================
                    // UBAH HALAMAN
                    // ====================================

                    if (
                        buttonInteraction.customId ===
                        'pending_previous'
                    ) {

                        currentPage--;

                    }

                    else if (
                        buttonInteraction.customId ===
                        'pending_next'
                    ) {

                        currentPage++;

                    }


                    // ====================================
                    // BATASI HALAMAN
                    // ====================================

                    if (currentPage < 0) {

                        currentPage = 0;

                    }

                    if (
                        currentPage >
                        totalPages - 1
                    ) {

                        currentPage =
                            totalPages - 1;

                    }


                    // ====================================
                    // UPDATE
                    // ====================================

                    await buttonInteraction.update({

                        embeds: [
                            createEmbed(currentPage)
                        ],

                        components: [
                            createButtons(currentPage)
                        ]

                    });

                }
            );


            // ========================================
            // SETELAH 5 MENIT
            // ========================================

            collector.on(
                'end',
                async () => {

                    try {

                        const disabledButtons =
                            new ActionRowBuilder()
                                .addComponents(

                                    new ButtonBuilder()
                                        .setCustomId(
                                            'pending_previous_disabled'
                                        )
                                        .setLabel(
                                            'Previous'
                                        )
                                        .setEmoji('◀️')
                                        .setStyle(
                                            ButtonStyle.Secondary
                                        )
                                        .setDisabled(true),

                                    new ButtonBuilder()
                                        .setCustomId(
                                            'pending_next_disabled'
                                        )
                                        .setLabel(
                                            'Next'
                                        )
                                        .setEmoji('▶️')
                                        .setStyle(
                                            ButtonStyle.Primary
                                        )
                                        .setDisabled(true)

                                );


                        await interaction.editReply({

                            components: [
                                disabledButtons
                            ]

                        });

                    } catch (error) {

                        console.error(
                            'Error menonaktifkan pagination:',
                            error
                        );

                    }

                }
            );


        } catch (error) {

            console.error(
                'ERROR /pending:',
                error
            );


            await interaction.editReply(
                '❌ Terjadi kesalahan saat mengambil data alumni Pending.'
            );

        }

    }

};