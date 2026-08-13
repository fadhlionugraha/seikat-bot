const {
    SlashCommandBuilder,
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle
} = require('discord.js');

const {
    getActivityLogs
} = require('../services/logService');


module.exports = {

    // ========================================
    // COMMAND
    // ========================================

        data: new SlashCommandBuilder()
            .setName('log')
            .setDescription(
                'Menampilkan aktivitas pengguna sistem'
            )

            .addStringOption(option =>
                option
                    .setName('user')
                    .setDescription(
                        'Nama atau member ID pengguna'
                    )
                    .setRequired(false)
            )

            .addStringOption(option =>
                option
                    .setName('action')
                    .setDescription(
                        'Jenis aktivitas'
                    )
                    .setRequired(false)
            )

            .addIntegerOption(option =>
                option
                    .setName('limit')
                    .setDescription(
                        'Jumlah log per halaman'
                    )
                    .setRequired(false)
                    .addChoices(
                        {
                            name: '5',
                            value: 5
                        },
                        {
                            name: '10',
                            value: 10
                        },
                        {
                            name: '15',
                            value: 15
                        }
                    )
            ),
    
   async handlePagination(interaction) {

        try {

            // ====================================
            // CEK ROLE ADMIN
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
                        '❌ Anda tidak memiliki akses.',

                    flags: 64

                });

            }


            // ====================================
            // CUSTOM ID
            //
            // log_next:2:BASE64
            // log_previous:1:BASE64
            // ====================================

            const parts =
                interaction.customId.split(':');


            const page =
                parseInt(
                    parts[1],
                    10
                );


            const encodedFilter =
                parts
                    .slice(2)
                    .join(':');


            // ====================================
            // DECODE FILTER
            // ====================================

            let filters = {};

            try {

                filters =
                    JSON.parse(

                        Buffer
                            .from(
                                encodedFilter,
                                'base64url'
                            )
                            .toString('utf8')

                    );

            } catch (error) {

                console.error(
                    'ERROR DECODE LOG FILTER:',
                    error
                );

                return interaction.reply({

                    content:
                        '❌ Filter activity log tidak valid.',

                    flags: 64

                });

            }


            // ====================================
            // FILTER
            // ====================================

            const user =
                filters.user || null;

            const action =
                filters.action || null;

            const limit =
                filters.limit || 5;


            // ====================================
            // AMBIL DATA
            // ====================================

            const result =
                await getActivityLogs(

                    page,

                    limit,

                    user,

                    action

                );


            // ====================================
            // EMBED
            // ====================================

            const embed =
                createLogEmbed(
                    result
                );


            // ====================================
            // PAGINATION
            // ====================================

            const components =
                createPaginationButtons(

                    result.page,

                    result.totalPages,

                    user,

                    action,

                    limit

                );


            // ====================================
            // UPDATE MESSAGE
            // ====================================

            await interaction.update({

                embeds: [
                    embed
                ],

                components

            });


        } catch (error) {

            console.error(
                'ERROR LOG PAGINATION:',
                error
            );


            if (
                interaction.deferred ||
                interaction.replied
            ) {

                return interaction.editReply({

                    content:
                        '❌ Gagal memuat activity log.',

                    embeds: [],

                    components: []

                });

            }


            return interaction.reply({

                content:
                    '❌ Gagal memuat activity log.',

                flags: 64

            });

        }

    },


    // ========================================
    // EXECUTE
    // ========================================

    async execute(interaction) {

        // ====================================
        // CEK ROLE ADMIN
        // ====================================

        const isAdmin =
            interaction.member.roles.cache.some(
                role =>
                    role.name.toLowerCase() === 'admin'
            );


        if (!isAdmin) {

            return interaction.reply({

                content:
                    '❌ Command ini hanya dapat digunakan oleh admin.',

                flags: 64

            });

        }

        const user =
            interaction.options.getString(
                'user'
            );

        const action =
            interaction.options.getString(
                'action'
            );

        const limit =
            interaction.options.getInteger(
                'limit'
            ) || 5;


        // ====================================
        // DEFER
        // ====================================

        await interaction.deferReply({
            flags: 64
        });


        try {

            // ==================================
            // HALAMAN AWAL
            // ==================================

            const page = 1;

            const result =
                await getActivityLogs(
                    page,
                    limit,
                    user,
                    action
                );


            // ==================================
            // EMBED
            // ==================================

            const embed =
                new EmbedBuilder()
                    .setTitle('📋 ACTIVITY LOG')
                    .setDescription(
                        'Riwayat aktivitas pengguna pada sistem.'
                    );

            const filters = [];

            if (result.user) {

                filters.push(
                    `👤 User: **${result.user}**`
                );

            }

            if (result.action) {

                filters.push(
                    `⚙️ Action: **${result.action}**`
                );

            }

            if (filters.length) {

                embed.setDescription(
                    filters.join('\n')
                );

            }


            // ==================================
            // PAGINATION
            // ==================================

            const components =
                createPaginationButtons(
                    page,
                    result.totalPages,
                    user,
                    action,
                    limit
                );


            // ==================================
            // RESPONSE
            // ==================================

            await interaction.editReply({

                embeds: [
                    embed
                ],

                components

            });


        } catch (error) {

            console.error(
                'ERROR /log:',
                error
            );


            await interaction.editReply({

                content:
                    '❌ Terjadi kesalahan saat mengambil activity log.',

                embeds: [],

                components: []

            });

        }

    }
    
    

};


// ========================================
// EMBED LOG
// ========================================

function createLogEmbed(result) {

    const {
        logs,
        page,
        totalPages
    } = result;


    const embed =
        new EmbedBuilder()

            .setTitle(
                '📋 ACTIVITY LOG'
            )

            .setDescription(
                'Riwayat aktivitas pengguna pada sistem.'
            );


    // ====================================
    // TIDAK ADA DATA
    // ====================================

    if (!logs.length) {

        embed.addFields({

            name:
                'Aktivitas',

            value:
                'Tidak ada aktivitas.'

        });

        embed.setFooter({

            text:
                `Halaman ${page} dari ${totalPages}`

        });

        return embed;

    }


    // ====================================
    // LOOP LOG
    // ====================================

    for (const log of logs) {


        // ==================================
        // NAMA USER
        // ==================================

        const userName =
            log.profiles?.full_name ||
            log.profiles?.member_id ||
            'User tidak diketahui';


        // ==================================
        // ACTION
        // ==================================

        const action =
            log.action ||
            'Aktivitas tidak diketahui';


        // ==================================
        // DETAILS
        // ==================================

        const details =
            formatDetails(
                log.details
            );


        // ==================================
        // WAKTU
        // ==================================

        const createdAt =
            log.created_at

                ? new Date(
                    log.created_at
                ).toLocaleString(

                    'id-ID',

                    {
                        dateStyle:
                            'medium',

                        timeStyle:
                            'short',

                        timeZone:
                            'Asia/Jakarta'
                    }

                )

                : '-';


        // ==================================
        // FIELD DISCORD
        // ==================================

        let value =
            `⚙️ **${action}**\n` +
            `📝 ${details}\n` +
            `🕐 ${createdAt} WIB`;


        // Discord Embed field value
        // maksimal 1024 karakter

        if (value.length > 1024) {

            value =
                value.substring(
                    0,
                    1000
                ) +
                '\n...';

        }


        embed.addFields({

            name:
                `👤 ${userName}`,

            value

        });

    }


    // ====================================
    // FOOTER
    // ====================================

    embed.setFooter({

        text:
            `Halaman ${page} dari ${totalPages}`

    });


    return embed;

}


// ========================================
// FORMAT DETAILS
// ========================================

function formatDetails(details) {

    if (!details) {
        return '-';
    }

    // Jangan tampilkan isi details
    return 'Aktivitas tercatat pada sistem.';
}


// ========================================
// PAGINATION BUTTON
// ========================================

function createPaginationButtons(
    page,
    totalPages,
    user = null,
    action = null,
    limit = 5
) {

    const filterData =
        Buffer
            .from(
                JSON.stringify({
                    user,
                    action,
                    limit
                })
            )
            .toString(
                'base64url'
            );


    const previous =
        new ButtonBuilder()

            .setCustomId(
                `log_previous:${page - 1}:${filterData}`
            )

            .setLabel(
                'Sebelumnya'
            )

            .setEmoji(
                '◀️'
            )

            .setStyle(
                ButtonStyle.Secondary
            )

            .setDisabled(
                page <= 1
            );


    const next =
        new ButtonBuilder()

            .setCustomId(
                `log_next:${page + 1}:${filterData}`
            )

            .setLabel(
                'Berikutnya'
            )

            .setEmoji(
                '▶️'
            )

            .setStyle(
                ButtonStyle.Secondary
            )

            .setDisabled(
                page >= totalPages
            );


    return [

        new ActionRowBuilder()
            .addComponents(
                previous,
                next
            )

    ];

}