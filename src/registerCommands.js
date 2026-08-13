require('dotenv').config();

const {
    REST,
    Routes
} = require('discord.js');


const dashboard =
    require('./commands/dashboard');

const pertumbuhan =
    require('./commands/pertumbuhan');

const status =
    require('./commands/status');

const health =
    require('./commands/health');

const userBaru =
    require('./commands/user-baru');

const angkatan =
    require('./commands/angkatan');

const pending =
    require('./commands/pending');

const cari =
    require('./commands/cari');

const report =
    require('./commands/report');

const exportCommand =
    require('./commands/export');

const log =
    require('./commands/log');

const logStat =
    require('./commands/log-stat');

const commandModules = [

    dashboard,
    pertumbuhan,
    status,
    health,
    userBaru,
    angkatan,
    pending,
    cari,
    report,
    exportCommand,
    log,
    logStat

];


const commands =
    commandModules.map(command => {

        // Command menggunakan SlashCommandBuilder
        if (command.data) {

            return command.data.toJSON();

        }


        // Command lama menggunakan
        // name + description
        return {

            name:
                command.name,

            description:
                command.description

        };

    });


const rest =
    new REST({
        version: '10'
    })
    .setToken(
        process.env.DISCORD_TOKEN
    );


async function registerCommands() {

    try {

        console.log(
            'Mendaftarkan slash command...'
        );


        await rest.put(

            Routes.applicationGuildCommands(

                process.env.CLIENT_ID,

                process.env.GUILD_ID

            ),

            {
                body: commands
            }

        );


        console.log(
            'Slash command berhasil didaftarkan.'
        );


        console.log(
            'Command yang didaftarkan:'
        );


        commands.forEach(
            command => {

                console.log(
                    `- /${command.name}`
                );

            }
        );


    } catch (error) {

        console.error(
            'Gagal mendaftarkan command:'
        );

        console.error(
            error
        );

    }

}


registerCommands();