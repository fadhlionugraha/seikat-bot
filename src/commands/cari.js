const {
    SlashCommandBuilder,
    EmbedBuilder
} = require('discord.js');

const {
    searchProfiles
} = require('../services/alumniService');

module.exports = {
    
    data: new SlashCommandBuilder()
        .setName('cari')
        .setDescription(
            'Mencari data alumni berdasarkan berbagai informasi profil'
        )
        .addStringOption(option =>
            option
                .setName('keyword')
                .setDescription(
                    'Nama, Member ID, email, angkatan, universitas, pekerjaan, atau domisili'
                )
                .setRequired(true)
        ),

    async execute(interaction) {

        const keyword =
            interaction.options.getString('keyword');

        await interaction.deferReply();

        try {

            const profiles =
                await searchProfiles(keyword);

            if (!profiles || profiles.length === 0) {

                return interaction.editReply(
                    `❌ Data alumni dengan keyword **${keyword}** tidak ditemukan.`
                );

            }

            const embed =
                new EmbedBuilder()
                    .setTitle('🔎 Hasil Pencarian Alumni')
                    .setDescription(
                        `Hasil pencarian untuk: **${keyword}**`
                    );

            for (
                let i = 0;
                i < Math.min(profiles.length, 10);
                i++
            ) {

                const profile = profiles[i];

                embed.addFields({
                    name: `${i + 1}. ${profile.full_name || '-'}`,
                    value:
                        `🆔 **Member ID:** \`${profile.member_id || '-'}\`\n` +
                        `🎓 **Angkatan:** ${profile.generation || '-'}\n` +
                        `📌 **Status:** ${profile.account_status || '-'}\n` +
                        `📧 **Email:** ${profile.email || '-'}\n` +
                        `📱 **No. HP:** ${profile.phone || '-'}\n` +
                        `🏫 **Universitas:** ${profile.university || '-'}\n` +
                        `📖 **Jurusan:** ${profile.major || '-'}\n` +
                        `💼 **Posisi:** ${profile.job_position || '-'}\n` +
                        `🏢 **Perusahaan:** ${profile.company_name || '-'}\n` +
                        `🏭 **Sektor:** ${profile.industry_sector || '-'}\n` +
                        `📍 **Domisili:** ${[
                            profile.domicile_city,
                            profile.domicile_province,
                            profile.domicile_country
                        ]
                            .filter(Boolean)
                            .join(', ') || '-'}\n` +
                        `📅 **Terdaftar:** ${
                            profile.created_at
                                ? new Date(profile.created_at)
                                    .toLocaleDateString('id-ID')
                                : '-'
                        }`,
                    inline: false
                });
            }

            embed.setFooter({
                text: 'SEIKAT Alumni Monitoring'
            });

            await interaction.editReply({
                embeds: [embed]
            });

        } catch (error) {

            console.error(
                'ERROR /cari:',
                error
            );

            await interaction.editReply(
                '❌ Terjadi kesalahan saat mencari data alumni.'
            );
        }
    }
};