const {
    EmbedBuilder
} = require('discord.js');

const {
    getStatusStatistics
} = require('../services/alumniService');


module.exports = {

    name: 'status',
    description: 'Menampilkan statistik status alumni',

    async execute(interaction) {

        console.log('Menjalankan /status...');

        try {

            const statistics =
                await getStatusStatistics();

            console.log(
                'Status statistics:',
                statistics
            );


            const embed =
                new EmbedBuilder()

                    .setTitle(
                        '📊 Status Alumni SEIKAT'
                    )

                    .addFields(

                        {
                            name: '🟢 Active',
                            value:
                                `${statistics.Active}`,
                            inline: true
                        },

                        {
                            name: '🟡 Pending',
                            value:
                                `${statistics.Pending}`,
                            inline: true
                        },

                        {
                            name: '🟠 On-Hold',
                            value:
                                `${statistics['On-Hold']}`,
                            inline: true
                        }

                    )

                    .setTimestamp()

                    .setFooter({
                        text:
                            'SEIKAT Alumni Monitoring'
                    });


            await interaction.reply({
                embeds: [embed]
            });


        } catch (error) {

            console.error(
                'ERROR /status:'
            );

            console.error(
                error
            );


            if (
                interaction.replied ||
                interaction.deferred
            ) {

                await interaction.editReply({
                    content:
                        '❌ Terjadi error saat mengambil statistik status.'
                });

            } else {

                await interaction.reply({

                    content:
                        '❌ Terjadi error saat mengambil statistik status.',

                    ephemeral: true

                });

            }

        }

    }

};