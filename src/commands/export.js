const {
    SlashCommandBuilder,
    EmbedBuilder,
    ActionRowBuilder,
    StringSelectMenuBuilder,
    ButtonBuilder,
    ButtonStyle,
    ComponentType,
    AttachmentBuilder,
    MessageFlags
} = require('discord.js');

const {
    getCategories,
    getCategory
} = require('../utils/exportFields');

const {
    getExportData,
    generateCsvBuffer,
    getExportSummary,
    generateFileName
} = require('../services/exportService');

const {
    isAdmin
} = require('../utils/adminCheck');


// ========================================
// KONFIGURASI
// ========================================

const SESSION_TIMEOUT = 10 * 60 * 1000;


// ========================================
// SESSION EXPORT
// ========================================

const exportSessions = new Map();


// ========================================
// COMMAND
// ========================================

module.exports = {

    data: new SlashCommandBuilder()
        .setName('export')
        .setDescription(
            'Export data alumni dengan field yang dapat dipilih.'
        ),

    async execute(interaction) {

        // ====================================
        // CEK ADMIN
        // ====================================

        console.log(
            `Command /export dari: ${interaction.user.tag}`
        );

        console.log(
            `User ID: ${interaction.user.id}`
        );

        console.log(
            'Role user:',
            interaction.member?.roles?.cache?.map(
                role => `${role.name} (${role.id})`
            )
        );


        if (!isAdmin(interaction)) {

            return interaction.reply({

                content:
                    '❌ Anda tidak memiliki izin menggunakan `/export`.',

                flags:
                    MessageFlags.Ephemeral

            });

        }


        // ====================================
        // BUAT SESSION
        // ====================================

        const sessionId =
            `${interaction.user.id}_${Date.now()}`;


        exportSessions.set(
            sessionId,
            {

                userId:
                    interaction.user.id,

                selectedCategories: [],

                selectedFields: [],

                filters: {

                    accountStatus:
                        'ALL',

                    generation:
                        'ALL',

                    startDate:
                        null,

                    endDate:
                        null

                },

                createdAt:
                    Date.now()

            }
        );


        // ====================================
        // SESSION TIMEOUT
        // ====================================

        setTimeout(
            () => {

                exportSessions.delete(
                    sessionId
                );

            },
            SESSION_TIMEOUT
        );


        // ====================================
        // TAMPILKAN KATEGORI
        // ====================================

        await showCategories(
            interaction,
            sessionId
        );

    }

};


// ========================================
// HELPER CEK SESSION
// ========================================

function getSession(sessionId) {

    return exportSessions.get(
        sessionId
    );

}


// ========================================
// HELPER CEK USER
// ========================================

function isSessionUser(
    interaction,
    session
) {

    return (
        session &&
        interaction.user.id ===
        session.userId
    );

}


// ========================================
// TAMPILKAN KATEGORI
// ========================================

async function showCategories(
    interaction,
    sessionId
) {

    const session =
        getSession(sessionId);


    if (!session) {

        return interaction.reply({

            content:
                '❌ Sesi export telah berakhir.',

            flags:
                MessageFlags.Ephemeral

        });

    }


    const categories =
        getCategories();


    // ====================================
    // SELECT CATEGORY
    // ====================================

    const menu =
        new StringSelectMenuBuilder()
            .setCustomId(
                `export_category_${sessionId}`
            )
            .setPlaceholder(
                'Pilih kategori data'
            )
            .setMinValues(1)
            .setMaxValues(
                Math.min(
                    categories.length,
                    25
                )
            )
            .addOptions(

                categories.map(
                    category => ({

                        label:
                            category.label
                                .replace(
                                    /^.\s/,
                                    ''
                                )
                                .substring(
                                    0,
                                    100
                                ),

                        value:
                            category.key,

                        description:
                            (
                                category.description ||
                                'Data alumni'
                            )
                            .substring(
                                0,
                                100
                            )

                    })
                )

            );


    const row =
        new ActionRowBuilder()
            .addComponents(
                menu
            );


    // ====================================
    // CANCEL
    // ====================================

    const cancelButton =
        new ButtonBuilder()
            .setCustomId(
                `export_cancel_${sessionId}`
            )
            .setLabel(
                'Batal'
            )
            .setStyle(
                ButtonStyle.Danger
            );


    const buttonRow =
        new ActionRowBuilder()
            .addComponents(
                cancelButton
            );


    // ====================================
    // EMBED
    // ====================================

    const embed =
        new EmbedBuilder()
            .setTitle(
                '📊 EXPORT DATA ALUMNI'
            )
            .setDescription(
                'Pilih satu atau beberapa kategori data yang ingin dimasukkan ke dalam file export.'
            )
            .addFields({

                name:
                    '🔐 Keamanan',

                value:
                    'Kategori yang mengandung data sensitif hanya dapat diekspor oleh Admin.'

            });


    const payload = {

        embeds: [
            embed
        ],

        components: [
            row,
            buttonRow
        ]

    };


    // ====================================
    // TAMPILKAN
    // ====================================

    if (
        interaction.deferred ||
        interaction.replied
    ) {

        await interaction.editReply(
            payload
        );

    } else {

        await interaction.reply(
            payload
        );

    }


    const message =
        await interaction.fetchReply();


    // ====================================
    // COLLECTOR KATEGORI
    // ====================================

    const collector =
        message.createMessageComponentCollector({

            time:
                SESSION_TIMEOUT,

            filter:
                component => {

                    return (
                        component.user.id ===
                        session.userId
                    );

                }

        });


    collector.on(
        'collect',
        async component => {

            try {

                // =================================
                // SELECT CATEGORY
                // =================================

                if (
                    component.isStringSelectMenu() &&
                    component.customId ===
                    `export_category_${sessionId}`
                ) {

                    session.selectedCategories =
                        component.values;


                    // PENTING:
                    // Hentikan collector kategori
                    // agar tidak menangkap interaction
                    // pada tahap berikutnya.

                    collector.stop(
                        'category_selected'
                    );


                    await showFields(
                        component,
                        sessionId
                    );

                    return;

                }


                // =================================
                // CANCEL
                // =================================

                if (
                    component.isButton() &&
                    component.customId ===
                    `export_cancel_${sessionId}`
                ) {

                    collector.stop(
                        'cancel'
                    );

                    exportSessions.delete(
                        sessionId
                    );


                    await component.update({

                        content:
                            '❌ Export dibatalkan.',

                        embeds: [],

                        components: []

                    });

                    return;

                }

            } catch (error) {

                console.error(
                    'ERROR CATEGORY COLLECTOR:',
                    error
                );

            }

        }
    );

}


// ========================================
// TAMPILKAN FIELD
// ========================================

async function showFields(
    interaction,
    sessionId
) {

    const session =
        getSession(sessionId);


    if (!session) {

        return interaction.update({

            content:
                '❌ Sesi export telah berakhir.',

            embeds: [],

            components: []

        });

    }


    // ====================================
    // GABUNGKAN FIELD
    // ====================================

    const fieldMap =
        new Map();


    for (
        const categoryKey
        of session.selectedCategories
    ) {

        const category =
            getCategory(
                categoryKey
            );


        if (!category) {
            continue;
        }


        for (
            const field
            of category.fields
        ) {

            if (
                !fieldMap.has(
                    field.key
                )
            ) {

                fieldMap.set(
                    field.key,
                    field
                );

            }

        }

    }


    const fields =
        Array.from(
            fieldMap.values()
        );


    if (
        fields.length === 0
    ) {

        return interaction.update({

            content:
                '❌ Tidak ada field yang tersedia.',

            embeds: [],

            components: []

        });

    }


    // ====================================
    // BATAS DISCORD
    // ====================================

    const visibleFields =
        fields.slice(
            0,
            25
        );


    // ====================================
    // SELECT FIELD
    // ====================================

    const menu =
        new StringSelectMenuBuilder()
            .setCustomId(
                `export_field_${sessionId}`
            )
            .setPlaceholder(
                'Pilih field yang ingin diekspor'
            )
            .setMinValues(1)
            .setMaxValues(
                visibleFields.length
            )
            .addOptions(

                visibleFields.map(
                    field => ({

                        label:
                            field.label
                                .substring(
                                    0,
                                    100
                                ),

                        value:
                            field.key,

                        description:
                            field.sensitive
                                ? '🔐 Data sensitif'
                                : 'Data umum'

                    })
                )

            );


    const row =
        new ActionRowBuilder()
            .addComponents(
                menu
            );


    // ====================================
    // BUTTON KEMBALI
    // ====================================

    const backButton =
        new ButtonBuilder()
            .setCustomId(
                `export_back_category_${sessionId}`
            )
            .setLabel(
                'Kembali'
            )
            .setStyle(
                ButtonStyle.Secondary
            );


    // ====================================
    // BUTTON LANJUT
    // ====================================

    const nextButton =
        new ButtonBuilder()
            .setCustomId(
                `export_next_filter_${sessionId}`
            )
            .setLabel(
                'Lanjut'
            )
            .setStyle(
                ButtonStyle.Primary
            );


    const buttonRow =
        new ActionRowBuilder()
            .addComponents(
                backButton,
                nextButton
            );


    // ====================================
    // EMBED
    // ====================================

    const embed =
        new EmbedBuilder()
            .setTitle(
                '📋 PILIH FIELD EXPORT'
            )
            .setDescription(
                'Pilih field yang ingin dimasukkan ke dalam file CSV.'
            );


    await interaction.update({

        embeds: [
            embed
        ],

        components: [
            row,
            buttonRow
        ]

    });


    const message =
        interaction.message;


    // ====================================
    // COLLECTOR FIELD
    // ====================================

    const collector =
        message.createMessageComponentCollector({

            time:
                SESSION_TIMEOUT,

            filter:
                component => {

                    return (
                        component.user.id ===
                        session.userId
                    );

                }

        });


    collector.on(
        'collect',
        async component => {

            try {

                // =================================
                // SELECT FIELD
                // =================================

                if (
                    component.isStringSelectMenu() &&
                    component.customId ===
                    `export_field_${sessionId}`
                ) {

                    session.selectedFields = [
                        ...component.values
                    ];

                    console.log(
                        `[EXPORT] Field dipilih oleh ${component.user.tag}:`,
                        session.selectedFields
                    );

                    // Akui interaction tanpa mengirim pesan
                    await component.deferUpdate();

                    return;
                }


                // =================================
                // NEXT
                // =================================

                if (
                    component.isButton() &&
                    component.customId ===
                    `export_next_filter_${sessionId}`
                ) {

                    if (
                        !session.selectedFields ||
                        session.selectedFields.length === 0
                    ) {

                        return component.reply({

                            content:
                                '❌ Pilih minimal satu field terlebih dahulu.',

                            flags:
                                MessageFlags.Ephemeral

                        });

                    }


                    collector.stop(
                        'next_filter'
                    );


                    await showFilters(
                        component,
                        sessionId
                    );

                    return;

                }


                // =================================
                // BACK
                // =================================

                if (
                    component.isButton() &&
                    component.customId ===
                    `export_back_category_${sessionId}`
                ) {

                    collector.stop(
                        'back_category'
                    );


                    await showCategories(
                        component,
                        sessionId
                    );

                    return;

                }

            } catch (error) {

                console.error(
                    'ERROR FIELD COLLECTOR:',
                    error
                );

            }

        }
    );

}


// ========================================
// FILTER
// ========================================

async function showFilters(
    interaction,
    sessionId
) {

    const session =
        getSession(sessionId);


    if (!session) {

        return interaction.reply({

            content:
                '❌ Sesi export telah berakhir.',

            flags:
                MessageFlags.Ephemeral

        });

    }


    // ====================================
    // STATUS MENU
    // ====================================

    const statusMenu =
        new StringSelectMenuBuilder()
            .setCustomId(
                `export_status_${sessionId}`
            )
            .setPlaceholder(
                'Pilih status akun'
            )
            .setMinValues(1)
            .setMaxValues(1)
            .addOptions(

                {
                    label:
                        'Semua Status',

                    value:
                        'ALL'
                },

                {
                    label:
                        'Active',

                    value:
                        'Active'
                },

                {
                    label:
                        'Pending',

                    value:
                        'Pending'
                },

                {
                    label:
                        'On-Hold',

                    value:
                        'On-Hold'
                }

            );


    const statusRow =
        new ActionRowBuilder()
            .addComponents(
                statusMenu
            );


    // ====================================
    // PREVIEW
    // ====================================

    const previewButton =
        new ButtonBuilder()
            .setCustomId(
                `export_preview_${sessionId}`
            )
            .setLabel(
                'Preview'
            )
            .setStyle(
                ButtonStyle.Primary
            );


    // ====================================
    // CANCEL
    // ====================================

    const cancelButton =
        new ButtonBuilder()
            .setCustomId(
                `export_cancel_filter_${sessionId}`
            )
            .setLabel(
                'Batal'
            )
            .setStyle(
                ButtonStyle.Danger
            );


    const buttonRow =
        new ActionRowBuilder()
            .addComponents(
                previewButton,
                cancelButton
            );


    // ====================================
    // EMBED
    // ====================================

    const embed =
        new EmbedBuilder()
            .setTitle(
                '⚙️ FILTER EXPORT'
            )
            .setDescription(
                'Pilih status akun. Jika tidak dipilih, seluruh status akan digunakan.'
            );


    await interaction.update({

        embeds: [
            embed
        ],

        components: [
            statusRow,
            buttonRow
        ]

    });


    const message =
        interaction.message;


    // ====================================
    // COLLECTOR FILTER
    // ====================================

    const collector =
        message.createMessageComponentCollector({

            time:
                SESSION_TIMEOUT,

            filter:
                component => {

                    return (
                        component.user.id ===
                        session.userId
                    );

                }

        });


    collector.on(
        'collect',
        async component => {

            try {

                // =================================
                // STATUS
                // =================================

                if (
                    component.isStringSelectMenu() &&
                    component.customId ===
                    `export_status_${sessionId}`
                ) {

                    session.filters.accountStatus =
                        component.values[0];

                    console.log(
                        `[EXPORT] Filter status: ${component.values[0]}`
                    );

                    // Akui interaction tanpa membuat pesan
                    await component.deferUpdate();

                    return;
                }


                // =================================
                // PREVIEW
                // =================================

                if (
                    component.isButton() &&
                    component.customId ===
                    `export_preview_${sessionId}`
                ) {

                    collector.stop(
                        'preview'
                    );


                    await showPreview(
                        component,
                        sessionId
                    );

                    return;

                }


                // =================================
                // CANCEL
                // =================================

                if (
                    component.isButton() &&
                    component.customId ===
                    `export_cancel_filter_${sessionId}`
                ) {

                    collector.stop(
                        'cancel'
                    );


                    exportSessions.delete(
                        sessionId
                    );


                    await component.update({

                        content:
                            '❌ Export dibatalkan.',

                        embeds: [],

                        components: []

                    });

                    return;

                }

            } catch (error) {

                console.error(
                    'ERROR FILTER COLLECTOR:',
                    error
                );

            }

        }
    );

}


// ========================================
// PREVIEW
// ========================================

async function showPreview(
    interaction,
    sessionId
) {

    const session =
        getSession(sessionId);


    if (!session) {

        return interaction.reply({

            content:
                '❌ Sesi export telah berakhir.',

            flags:
                MessageFlags.Ephemeral

        });

    }


    await interaction.deferUpdate();


    try {

        // =================================
        // AMBIL DATA
        // =================================

        const result =
            await getExportData(
                session.selectedFields,
                session.filters
            );


        // =================================
        // SUMMARY
        // =================================

        const summary =
            getExportSummary(
                result.data,
                session.selectedFields,
                session.filters
            );


        // =================================
        // FIELD TEXT
        // =================================

        const fieldText =
            summary.fields
                .map(
                    field =>
                        `• ${field}`
                )
                .join('\n');


        // =================================
        // SENSITIVE
        // =================================

        const sensitiveText =
            summary.hasSensitiveData
                ? '🔐 Ya'
                : 'Tidak';


        // =================================
        // EMBED
        // =================================

        const embed =
            new EmbedBuilder()
                .setTitle(
                    '📋 PREVIEW EXPORT'
                )
                .setDescription(
                    'Periksa konfigurasi export sebelum membuat file.'
                )
                .addFields(

                    {
                        name:
                            '📊 Jumlah Data',

                        value:
                            `**${summary.totalData}** user`,

                        inline:
                            true
                    },

                    {
                        name:
                            '📁 Jumlah Field',

                        value:
                            `**${summary.totalFields}** field`,

                        inline:
                            true
                    },

                    {
                        name:
                            '🔐 Data Sensitif',

                        value:
                            sensitiveText,

                        inline:
                            true
                    },

                    {
                        name:
                            '📋 Field',

                        value:
                            fieldText.substring(
                                0,
                                1024
                            )

                    }

                );


        // =================================
        // CONFIRM
        // =================================

        const confirmButton =
            new ButtonBuilder()
                .setCustomId(
                    `export_confirm_${sessionId}`
                )
                .setLabel(
                    'Generate CSV'
                )
                .setStyle(
                    ButtonStyle.Success
                );


        // =================================
        // CANCEL
        // =================================

        const cancelButton =
            new ButtonBuilder()
                .setCustomId(
                    `export_cancel_preview_${sessionId}`
                )
                .setLabel(
                    'Batal'
                )
                .setStyle(
                    ButtonStyle.Danger
                );


        const row =
            new ActionRowBuilder()
                .addComponents(
                    confirmButton,
                    cancelButton
                );


        await interaction.editReply({

            embeds: [
                embed
            ],

            components: [
                row
            ]

        });


        const message =
            interaction.message;


        // =================================
        // COLLECTOR PREVIEW
        // =================================

        const collector =
            message.createMessageComponentCollector({

                time:
                    SESSION_TIMEOUT,

                filter:
                    component => {

                        return (
                            component.user.id ===
                            session.userId
                        );

                    }

            });


        collector.on(
            'collect',
            async component => {

                try {

                    // ==========================
                    // GENERATE
                    // ==========================

                    if (
                        component.isButton() &&
                        component.customId ===
                        `export_confirm_${sessionId}`
                    ) {

                        collector.stop(
                            'generate'
                        );


                        await generateExport(
                            component,
                            sessionId
                        );

                        return;

                    }


                    // ==========================
                    // CANCEL
                    // ==========================

                    if (
                        component.isButton() &&
                        component.customId ===
                        `export_cancel_preview_${sessionId}`
                    ) {

                        collector.stop(
                            'cancel'
                        );


                        exportSessions.delete(
                            sessionId
                        );


                        await component.update({

                            content:
                                '❌ Export dibatalkan.',

                            embeds: [],

                            components: []

                        });

                        return;

                    }

                } catch (error) {

                    console.error(
                        'ERROR PREVIEW COLLECTOR:',
                        error
                    );

                }

            }
        );


    } catch (error) {

        console.error(
            'ERROR PREVIEW EXPORT:',
            error
        );


        await interaction.editReply({

            content:
                '❌ Gagal membuat preview export.',

            embeds: [],

            components: []

        });

    }

}


// ========================================
// GENERATE EXPORT
// ========================================

async function generateExport(
    interaction,
    sessionId
) {

    const session =
        getSession(sessionId);


    if (!session) {

        return interaction.reply({

            content:
                '❌ Sesi export telah berakhir.',

            flags:
                MessageFlags.Ephemeral

        });

    }


    await interaction.deferUpdate();


    try {

        // =================================
        // VALIDASI FIELD
        // =================================

        if (
            !session.selectedFields ||
            session.selectedFields.length === 0
        ) {

            return interaction.editReply({

                content:
                    '❌ Tidak ada field yang dipilih.',

                embeds: [],

                components: []

            });

        }


        // =================================
        // AMBIL DATA
        // =================================

        const result =
            await getExportData(
                session.selectedFields,
                session.filters
            );


        // =================================
        // BUAT CSV
        // =================================

        const buffer =
            generateCsvBuffer(
                result.data,
                session.selectedFields
            );


        // =================================
        // FILE NAME
        // =================================

        const fileName =
            generateFileName();


        const attachment =
            new AttachmentBuilder(
                buffer,
                {
                    name:
                        fileName
                }
            );


        // =================================
        // KIRIM FILE
        // =================================

        await interaction.editReply({

            content:
                `✅ Export berhasil.\n\n` +
                `📊 Data: **${result.total}** user\n` +
                `📁 Field: **${result.fields.length}**\n` +
                `📄 File: **${fileName}**`,

            embeds: [],

            components: [],

            files: [
                attachment
            ]

        });


        // =================================
        // HAPUS SESSION
        // =================================

        exportSessions.delete(
            sessionId
        );


        console.log(
            `[EXPORT] ${interaction.user.tag} ` +
            `exported ${result.total} profiles ` +
            `with ${result.fields.length} fields.`
        );


    } catch (error) {

        console.error(
            'ERROR GENERATE EXPORT:',
            error
        );


        await interaction.editReply({

            content:
                '❌ Gagal membuat file export. Silakan coba lagi.',

            embeds: [],

            components: []

        });

    }

}