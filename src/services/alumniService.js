const supabase = require('../supabase');

// ==================================================
// TOTAL PROFIL
// ==================================================

async function getTotalProfiles() {

    const { count, error } = await supabase
        .from('profiles')
        .select('*', {
            count: 'exact',
            head: true
        });

    if (error) {
        console.error(
            '[Supabase] getTotalProfiles:',
            error
        );

        throw error;
    }

    return count || 0;
}


// ==================================================
// TOTAL PROFIL BERDASARKAN STATUS
// ==================================================

async function getProfilesByStatus(status) {

    const { count, error } = await supabase
        .from('profiles')
        .select('*', {
            count: 'exact',
            head: true
        })
        .eq('account_status', status);

    if (error) {
        console.error(
            `[Supabase] getProfilesByStatus(${status}):`,
            error
        );

        throw error;
    }

    return count || 0;
}


// ========================================
// STATISTIK STATUS
// ========================================

async function getStatusStatistics() {

    const [
        activeResult,
        pendingResult,
        onHoldResult
    ] = await Promise.all([

        // ACTIVE
        supabase
            .from('profiles')
            .select('*', {
                count: 'exact',
                head: true
            })
            .eq('account_status', 'Active'),


        // PENDING
        supabase
            .from('profiles')
            .select('*', {
                count: 'exact',
                head: true
            })
            .eq('account_status', 'Pending'),


        // ON-HOLD
        supabase
            .from('profiles')
            .select('*', {
                count: 'exact',
                head: true
            })
            .eq('account_status', 'On-Hold')

    ]);


    // ========================================
    // CEK ERROR
    // ========================================

    if (activeResult.error) {

        console.error(
            'Error Active:',
            activeResult.error
        );

        throw activeResult.error;
    }


    if (pendingResult.error) {

        console.error(
            'Error Pending:',
            pendingResult.error
        );

        throw pendingResult.error;
    }


    if (onHoldResult.error) {

        console.error(
            'Error On-Hold:',
            onHoldResult.error
        );

        throw onHoldResult.error;
    }


    // ========================================
    // HASIL
    // ========================================

    return {

        Active:
            activeResult.count || 0,

        Pending:
            pendingResult.count || 0,

        'On-Hold':
            onHoldResult.count || 0

    };

}


// ==================================================
// USER BARU BULAN INI
// ==================================================

async function getNewProfilesCountThisMonth() {

    const now = new Date();

    const startOfMonth = new Date(
        now.getFullYear(),
        now.getMonth(),
        1
    );

    const startOfNextMonth = new Date(
        now.getFullYear(),
        now.getMonth() + 1,
        1
    );

    const { count, error } = await supabase
        .from('profiles')
        .select('*', {
            count: 'exact',
            head: true
        })
        .eq('account_status', 'Active')
        .gte(
            'created_at',
            startOfMonth.toISOString()
        )
        .lt(
            'created_at',
            startOfNextMonth.toISOString()
        );

    if (error) {
        throw error;
    }

    return count || 0;
}


// ==================================================
// STATISTIK ANGKATAN
// ==================================================

async function getGenerationStatistics() {

    const statistics = {};

    const pageSize = 1000;
    let from = 0;

    while (true) {

        const to = from + pageSize - 1;

        const { data, error } = await supabase
            .from('profiles')
            .select('generation')
            .eq('account_status', 'Active')
            .range(from, to);

        if (error) {
            console.error(
                'Error getGenerationStatistics:',
                error
            );

            throw error;
        }

        if (!data || data.length === 0) {
            break;
        }

        for (const profile of data) {

            const generation =
                profile.generation ||
                'Tidak diketahui';

            if (!statistics[generation]) {
                statistics[generation] = 0;
            }

            statistics[generation]++;
        }

        if (data.length < pageSize) {
            break;
        }

        from += pageSize;
    }

    return statistics;
}


// ==================================================
// PERTUMBUHAN BULANAN
// ==================================================

async function getMonthlyGrowth(months = 6) {

    // ==========================================
    // Tentukan periode monitoring
    // ==========================================

    const now = new Date();

    const startDate = new Date(
        now.getFullYear(),
        now.getMonth() - (months - 1),
        1
    );

    const endDate = new Date(
        now.getFullYear(),
        now.getMonth() + 1,
        1
    );

    // ==========================================
    // Ambil data dari Supabase
    //
    // Sama seperti query:
    //
    // SELECT
    //     created_at,
    //     generation,
    //     account_status
    // FROM profiles
    // WHERE account_status = 'Active'
    //
    // ==========================================

    const { data, error } = await supabase
        .from('profiles')
        .select(`
            created_at,
            generation,
            account_status
        `)
        .eq('account_status', 'Active')
        .gte(
            'created_at',
            startDate.toISOString()
        )
        .lt(
            'created_at',
            endDate.toISOString()
        );

    if (error) {

        console.error(
            '[Supabase] getMonthlyGrowth:',
            error
        );

        throw error;
    }

    // ==========================================
    // Membuat object hasil
    // ==========================================

    const result = {};

    for (
        let i = months - 1;
        i >= 0;
        i--
    ) {

        const date = new Date(
            now.getFullYear(),
            now.getMonth() - i,
            1
        );

        const year =
            date.getFullYear();

        const month =
            String(
                date.getMonth() + 1
            ).padStart(2, '0');

        const key =
            `${year}-${month}`;

        result[key] = {
            total: 0,
            generations: {}
        };
    }

    // ==========================================
    // Proses data
    // ==========================================

    for (const profile of data || []) {

        if (!profile.created_at) {
            continue;
        }

        /*
         * Ambil tanggal dari created_at.
         *
         * Kita gunakan UTC secara eksplisit agar
         * hasil tidak berubah tergantung timezone
         * komputer/server tempat bot berjalan.
         */

        const created =
            new Date(profile.created_at);

        const year =
            created.getUTCFullYear();

        const month =
            String(
                created.getUTCMonth() + 1
            ).padStart(2, '0');

        const key =
            `${year}-${month}`;

        // ========================================
        // Pastikan bulan masuk periode monitoring
        // ========================================

        if (!result[key]) {
            continue;
        }

        // ========================================
        // Tambahkan total user
        // ========================================

        result[key].total++;

        // ========================================
        // Tambahkan berdasarkan angkatan
        // ========================================

        const generation =
            profile.generation ||
            'Tidak diketahui';

        if (
            !result[key]
                .generations[generation]
        ) {

            result[key]
                .generations[generation] = 0;
        }

        result[key]
            .generations[generation]++;
    }

    return result;
}


// ========================================
// USER TERBARU
// ========================================

async function getLatestProfiles(limit = 10) {

    const { data, error } = await supabase
        .from('profiles')
        .select(`
            member_id,
            full_name,
            generation,
            account_status,
            created_at,
            updated_at
        `)
        .order('updated_at', {
            ascending: false
        })
        .limit(limit);

    if (error) {

        console.error(
            'Error getLatestProfiles:',
            error
        );

        throw error;
    }

    return data || [];
}

// ========================================
// DAFTAR PROFIL BELUM VERIFIKASI
// ========================================

async function getPendingProfilesList() {

    const { data, error } = await supabase
        .from('profiles')
        .select(`
            member_id,
            full_name,
            generation,
            account_status,
            created_at
        `)
        .eq('account_status', 'Pending')
        .order('created_at', {
            ascending: true
        });

    if (error) {

        console.error(
            'Error getPendingProfilesList:',
            error
        );

        throw error;
    }

    return data || [];
}

// ========================================
// DAFTAR PROFIL ON-HOLD
// ========================================

async function getOnHoldProfilesList() {

    const { data, error } = await supabase
        .from('profiles')
        .select(`
            member_id,
            full_name,
            generation,
            account_status,
            created_at,
            updated_at
        `)
        .eq('account_status', 'On-Hold')
        .order('updated_at', {
            ascending: false
        });

    if (error) {

        console.error(
            'Error getOnHoldProfilesList:',
            error
        );

        throw error;
    }

    return data || [];
}

// ========================================
// PENCARIAN ALUMNI
// ========================================

async function searchProfiles(keyword) {

    const search =
        keyword
            .trim()
            .replace(/[%(),]/g, '');

    if (!search) {
        return [];
    }

    const { data, error } = await supabase
        .from('profiles')
        .select(`
            member_id,
            full_name,
            email,
            phone,
            generation,
            account_status,
            university,
            major,
            job_type,
            job_position,
            company_name,
            industry_sector,
            domicile_country,
            domicile_province,
            domicile_city,
            created_at
        `)
        .or(
            [
                `full_name.ilike.${search}%`,
                `member_id.ilike.${search}%`,
                `email.ilike.${search}%`,
                `phone.ilike.${search}%`,
                `generation.ilike.${search}%`,
                `university.ilike.${search}%`,
                `major.ilike.${search}%`,
                `job_position.ilike.${search}%`,
                `company_name.ilike.${search}%`,
                `industry_sector.ilike.${search}%`,
                `domicile_country.ilike.${search}%`,
                `domicile_province.ilike.${search}%`,
                `domicile_city.ilike.${search}%`
            ].join(',')
        )
        .order('full_name', {
            ascending: true
        })
        .limit(10);

    if (error) {

        console.error(
            'Error searchProfiles:',
            error
        );

        throw error;
    }

    console.log('KEYWORD SEARCH:', search);
    console.log('RESULT:', data);

    return data || [];
}

// ==================================================
// EXPORT
// ==================================================

module.exports = {

    getTotalProfiles,
    getProfilesByStatus,
    getStatusStatistics,
    getNewProfilesCountThisMonth,
    getGenerationStatistics,
    getMonthlyGrowth,
    getLatestProfiles,
    getPendingProfilesList,
    getOnHoldProfilesList,
    searchProfiles
};