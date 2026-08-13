function isAdmin(interaction) {

    // Pastikan interaction berasal dari guild
    if (!interaction.guild) {
        return false;
    }

    // Pastikan member tersedia
    if (!interaction.member) {
        return false;
    }

    // Role admin dari .env
    const adminRoleId =
        process.env.ADMIN_ROLE_ID;

    if (!adminRoleId) {

        console.error(
            '❌ ADMIN_ROLE_ID belum diatur di .env'
        );

        return false;
    }

    // Cek apakah user memiliki role admin
    return interaction.member.roles.cache.has(
        adminRoleId
    );
}

module.exports = {
    isAdmin
};