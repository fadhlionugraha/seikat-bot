require('dotenv').config();

const exportCommand =
    require('./commands/export');

const logCommand =
    require('./commands/log');

const fs = require('fs');
const path = require('path');

const {
    Client,
    Collection,
    GatewayIntentBits
} = require('discord.js');


// ========================================
// VALIDASI ENV
// ========================================

if (!process.env.DISCORD_TOKEN) {

    console.error(
        '❌ DISCORD_TOKEN tidak ditemukan di .env'
    );

    process.exit(1);
}


// ========================================
// CLIENT DISCORD
// ========================================

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds
    ]
});


// ========================================
// COLLECTION COMMAND
// ========================================

client.commands = new Collection();


// ========================================
// LOAD COMMAND
// ========================================

const commandsPath =
    path.join(__dirname, 'commands');

const commandFiles =
    fs.readdirSync(commandsPath)
        .filter(
            file => file.endsWith('.js')
        );


console.log(
    '\n========================================'
);

console.log(
    'MEMUAT SLASH COMMAND'
);

console.log(
    '========================================\n'
);


for (const file of commandFiles) {

    try {

        const filePath =
            path.join(commandsPath, file);

        const command =
            require(filePath);


        // ====================================
        // FORMAT BARU
        // SlashCommandBuilder
        // ====================================

        if (
            command.data &&
            typeof command.data.toJSON === 'function' &&
            typeof command.execute === 'function'
        ) {

            const commandData =
                command.data.toJSON();

            if (
                !commandData.name ||
                !commandData.description
            ) {

                console.error(
                    `❌ Command ${file} tidak memiliki name/description.`
                );

                continue;
            }

            client.commands.set(
                commandData.name,
                command
            );

            console.log(
                `✓ Command dimuat: /${commandData.name}`
            );

            continue;
        }


        // ====================================
        // FORMAT LAMA
        // name + description + execute
        // ====================================

        if (
            command.name &&
            command.description &&
            typeof command.execute === 'function'
        ) {

            client.commands.set(
                command.name,
                command
            );

            console.log(
                `✓ Command dimuat: /${command.name}`
            );

            continue;
        }


        // ====================================
        // COMMAND TIDAK VALID
        // ====================================

        console.error(
            `❌ Command ${file} tidak valid.`
        );

        console.error(
            '   Format yang didukung:'
        );

        console.error(
            '   1. data: SlashCommandBuilder + execute'
        );

        console.error(
            '   2. name + description + execute'
        );


    } catch (error) {

        console.error(
            `❌ Gagal memuat ${file}:`
        );

        console.error(error);

    }

}


// ========================================
// HASIL LOAD COMMAND
// ========================================

console.log(
    '\n========================================'
);

console.log(
    `✓ Total command aktif: ${client.commands.size}`
);

console.log(
    '========================================\n'
);


// ========================================
// CLIENT READY
// ========================================

client.once(
    'clientReady',
    readyClient => {

        console.log(
            '✓ Login Discord berhasil.'
        );

        console.log(
            `✓ Bot aktif sebagai ${readyClient.user.tag}`
        );

        console.log(
            `✓ Total command aktif: ${readyClient.commands.size}`
        );

        console.log(
            '✓ Monitoring Seikat siap digunakan.\n'
        );

    }
);


// ========================================
// INTERACTION
// ========================================

client.on(
    'interactionCreate',
    async interaction => {
        if (interaction.isStringSelectMenu()) {

            if (
                interaction.customId ===
                'export_fields'
            ) {

                return exportCommand
                    .handleFieldSelection(
                        interaction
                    );

            }


            if (
                interaction.customId ===
                'export_status'
            ) {

                return exportCommand
                    .handleStatus(
                        interaction
                    );

            }


            if (
                interaction.customId ===
                'export_generation'
            ) {

                return exportCommand
                    .handleGeneration(
                        interaction
                    );

            }


            if (
                interaction.customId ===
                'export_period'
            ) {

                return exportCommand
                    .handlePeriod(
                        interaction
                    );

            }


            if (
                interaction.customId ===
                'export_datefield'
            ) {

                return exportCommand
                    .handleDateField(
                        interaction
                    );

            }

        }

        if (interaction.isButton()) {

            if (
                interaction.customId ===
                'export_continue'
            ) {

                return exportCommand
                    .handleContinue(
                        interaction
                    );

            }


            if (
                interaction.customId ===
                'export_preview'
            ) {

                return exportCommand
                    .handlePreview(
                        interaction
                    );

            }


            if (
                interaction.customId ===
                'export_generate'
            ) {

                return exportCommand
                    .handleGenerate(
                        interaction
                    );

            }


            if (
                interaction.customId ===
                'export_back'
            ) {

                return exportCommand
                    .handleBack(
                        interaction
                    );

            }


            if (
                interaction.customId ===
                'export_cancel'
            ) {

                return exportCommand
                    .handleCancel(
                        interaction
                    );

            }

            // ========================================
            // LOG PAGINATION
            // ========================================

            if (
                interaction.customId.startsWith(
                    'log_next:'
                ) ||
                interaction.customId.startsWith(
                    'log_previous:'
                )
            ) {

                return logCommand.handlePagination(
                    interaction
                );

            }

        }

        // Hanya proses slash command
        if (!interaction.isChatInputCommand()) {
            return;
        }


        // ====================================
        // CARI COMMAND
        // ====================================

        const command =
            client.commands.get(
                interaction.commandName
            );


        // ====================================
        // COMMAND TIDAK DITEMUKAN
        // ====================================

        if (!command) {

            console.error(
                `❌ Command /${interaction.commandName} tidak ditemukan.`
            );

            try {

                if (
                    interaction.replied ||
                    interaction.deferred
                ) {

                    await interaction.followUp({
                        content:
                            '❌ Command tidak ditemukan.',
                        ephemeral: true
                    });

                } else {

                    await interaction.reply({
                        content:
                            '❌ Command tidak ditemukan.',
                        ephemeral: true
                    });

                }

            } catch (error) {

                console.error(
                    'Gagal mengirim response:',
                    error
                );

            }

            return;
        }


        // ====================================
        // LOG COMMAND
        // ====================================

        console.log(
            `Command diterima: /${interaction.commandName}`
        );


        // ====================================
        // EXECUTE COMMAND
        // ====================================

        try {

            await command.execute(
                interaction
            );

        } catch (error) {

            console.error(
                `ERROR /${interaction.commandName}:`
            );

            console.error(error);


            // ====================================
            // RESPONSE ERROR
            // ====================================

            try {

                if (
                    interaction.replied ||
                    interaction.deferred
                ) {

                    await interaction.editReply({
                        content:
                            '❌ Terjadi kesalahan saat menjalankan command.'
                    });

                } else {

                    await interaction.reply({
                        content:
                            '❌ Terjadi kesalahan saat menjalankan command.',
                        ephemeral: true
                    });

                }

            } catch (replyError) {

                console.error(
                    'Gagal mengirim error response:',
                    replyError
                );

            }

        }

    }
);


// ========================================
// DISCORD ERROR
// ========================================

client.on(
    'error',
    error => {

        console.error(
            '❌ Discord Client Error:'
        );

        console.error(error);

    }
);


// ========================================
// DISCORD WARNING
// ========================================

client.on(
    'warn',
    warning => {

        console.warn(
            '⚠️ Discord Warning:'
        );

        console.warn(warning);

    }
);


// ========================================
// UNHANDLED REJECTION
// ========================================

process.on(
    'unhandledRejection',
    error => {

        console.error(
            '❌ Unhandled Promise Rejection:'
        );

        console.error(error);

    }
);


// ========================================
// UNCAUGHT EXCEPTION
// ========================================

process.on(
    'uncaughtException',
    error => {

        console.error(
            '❌ Uncaught Exception:'
        );

        console.error(error);

    }
);


// ========================================
// LOGIN
// ========================================

client.login(
    process.env.DISCORD_TOKEN
)
.catch(error => {

    console.error(
        '❌ Gagal login ke Discord:'
    );

    console.error(error);

    process.exit(1);

});

process.on('unhandledRejection', error => {
    console.error(
        'Unhandled Rejection:',
        error
    );
});

process.on('uncaughtException', error => {
    console.error(
        'Uncaught Exception:',
        error
    );
}); 