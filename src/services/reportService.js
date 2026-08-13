const supabase = require('../supabase');


// ========================================
// TOTAL PROFILES
// ========================================

async function getTotalAlumni() {

    const {
        count,
        error
    } = await supabase
        .from('profiles')
        .select('id', {
            count: 'exact',
            head: true
        });

    if (error) {
        throw error;
    }

    return count || 0;
}


// ========================================
// STATUS ALUMNI
// ========================================

async function getAlumniStatusStatistics() {

    const {
        data,
        error
    } = await supabase
        .from('profiles')
        .select('account_status');

    if (error) {
        throw error;
    }

    const statistics = {};

    for (const profile of data || []) {

        const status =
            profile.account_status || 'NULL';

        statistics[status] =
            (statistics[status] || 0) + 1;
    }

    return statistics;
}


// ========================================
// COUNT STATUS DENGAN EXACT COUNT
// ========================================

async function getExactStatusCount(status) {

    const {
        count,
        error
    } = await supabase
        .from('profiles')
        .select('id', {
            count: 'exact',
            head: true
        })
        .eq('account_status', status);

    if (error) {
        throw error;
    }

    return count || 0;
}


// ========================================
// STATUS EXACT
// ========================================

async function getExactStatusStatistics() {

    const [
        active,
        pending,
        onHold
    ] = await Promise.all([

        getExactStatusCount('Active'),

        getExactStatusCount('Pending'),

        getExactStatusCount('On-Hold')

    ]);

    return {

        Active: active,

        Pending: pending,

        'On-Hold': onHold

    };
}


// ========================================
// USER BARU BULAN INI
// ========================================

async function getNewAlumniThisMonth() {

    const now = new Date();

    const startOfMonth =
        new Date(
            now.getFullYear(),
            now.getMonth(),
            1
        );

    const startOfNextMonth =
        new Date(
            now.getFullYear(),
            now.getMonth() + 1,
            1
        );

    const {
        count,
        error
    } = await supabase
        .from('profiles')
        .select('id', {
            count: 'exact',
            head: true
        })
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


// ========================================
// ANGKATAN
// ========================================

async function getGenerationStatistics() {

    /*
     * Tidak menggunakan RPC.
     *
     * Data generation diambil langsung
     * dari tabel profiles Supabase.
     *
     * Pagination digunakan agar tidak
     * terkena batas 1000 data.
     */

    const PAGE_SIZE = 1000;

    let from = 0;

    const statistics = {};

    while (true) {

        const {
            data,
            error
        } = await supabase
            .from('profiles')
            .select('generation')
            .range(
                from,
                from + PAGE_SIZE - 1
            );

        if (error) {
            throw error;
        }

        if (!data || data.length === 0) {
            break;
        }

        for (const profile of data) {

            const generation =
                profile.generation === null ||
                profile.generation === undefined ||
                profile.generation === ''

                    ? 'Tidak diketahui'

                    : String(
                        profile.generation
                    );

            statistics[generation] =
                (statistics[generation] || 0) + 1;
        }

        /*
         * Jika jumlah data kurang dari
         * PAGE_SIZE berarti sudah sampai
         * halaman terakhir.
         */

        if (data.length < PAGE_SIZE) {
            break;
        }

        from += PAGE_SIZE;
    }


    /*
     * Ubah object menjadi array
     * sesuai format yang digunakan
     * oleh report Discord.
     */

    return Object.entries(statistics)
        .map(([generation, jumlah]) => [

            generation,

            Number(jumlah)

        ])
        .sort(
            (a, b) =>
                b[1] - a[1]
        );
}

// ========================================
// KELENGKAPAN PROFIL
// ========================================

async function getProfileCompletenessStatistics() {

    const PAGE_SIZE = 1000;

    let from = 0;

    let lengkap = 0;
    let belumLengkap = 0;

    while (true) {

        const {
            data,
            error
        } = await supabase
            .from('profiles')
            .select(`
                full_name,
                email,
                phone,
                generation,
                university,
                major,
                job_position,
                company_name,
                industry_sector,
                domicile_country,
                domicile_province,
                domicile_city
            `)
            .range(
                from,
                from + PAGE_SIZE - 1
            );

        if (error) {
            throw error;
        }

        if (!data || data.length === 0) {
            break;
        }

        for (const profile of data) {

            // ========================================
            // FIELD YANG WAJIB LENGKAP
            // ========================================

            const requiredFields = [
                'full_name',
                'email',
                'phone',
                'generation',
                'university',
                'major',
                'job_position',
                'company_name',
                'industry_sector',
                'domicile_country',
                'domicile_province',
                'domicile_city'
            ];


            // ========================================
            // CEK DATA KOSONG
            // ========================================

            const incompleteFields =
                requiredFields.filter(field => {

                    const value =
                        profile[field];

                    return (
                        value === null ||
                        value === undefined ||
                        (
                            typeof value === 'string' &&
                            value.trim() === ''
                        )
                    );

                });


            // ========================================
            // STATUS KELENGKAPAN
            // ========================================

            if (incompleteFields.length === 0) {

                lengkap++;

            } else {

                belumLengkap++;

                console.log(
                    'Profil belum lengkap:',
                    {
                        nama: profile.full_name,
                        email: profile.email,
                        fieldKosong: incompleteFields
                    }
                );
            }
        }


        // ========================================
        // CEK HALAMAN TERAKHIR
        // ========================================

        if (data.length < PAGE_SIZE) {
            break;
        }

        from += PAGE_SIZE;
    }


    // ========================================
    // HASIL
    // ========================================

    console.log('================================');
    console.log('KELENGKAPAN PROFIL');
    console.log('Lengkap:', lengkap);
    console.log('Belum Lengkap:', belumLengkap);
    console.log(
        'Total:',
        lengkap + belumLengkap
    );
    console.log('================================');


    return {

        Lengkap: lengkap,

        'Belum Lengkap': belumLengkap

    };
}

// ========================================
// REPORT UTAMA
// ========================================

async function getAlumniReport() {

    const [
        total,
        status,
        newThisMonth,
        generations,
        profileCompleteness

    ] = await Promise.all([

        getTotalAlumni(),

        getExactStatusStatistics(),

        getNewAlumniThisMonth(),

        getGenerationStatistics(),

        getProfileCompletenessStatistics()

    ]);

    const statusTotal =
        Object.values(status)
            .reduce(
                (sum, value) =>
                    sum + value,
                0
            );

    const generationTotal =
        generations
            .reduce(
                (sum, [, value]) =>
                    sum + value,
                0
            );

    const profileCompletenessPercentage =
    total > 0
        ? (
            profileCompleteness.Lengkap /
            total
        ) * 100
        : 0;

    return {
        total,
        status,
        newThisMonth,
        generations,
        profileCompleteness,
        profileCompletenessPercentage,
        statusTotal,
        generationTotal
    };
}


// ========================================
// EXPORT
// ========================================

module.exports = {

    getTotalAlumni,

    getAlumniStatusStatistics,

    getExactStatusCount,

    getExactStatusStatistics,

    getNewAlumniThisMonth,

    getGenerationStatistics,

    getProfileCompletenessStatistics,

    getAlumniReport

};