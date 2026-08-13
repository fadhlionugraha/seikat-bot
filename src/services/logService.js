// ========================================
// LOG SERVICE
// ========================================

const supabase = require('../supabase');

// ========================================
// GET ACTIVITY LOGS
// ========================================

async function getActivityLogs(
    page = 1,
    limit = 5,
    user = null,
    action = null
) {

    const from =
        (page - 1) * limit;

    const to =
        from + limit - 1;

    let query =
        supabase
            .from('activity_logs')
            .select(
                `
                id,
                user_id,
                action,
                details,
                created_at,
                profiles (
                    full_name,
                    member_id
                )
                `,
                {
                    count: 'exact'
                }
            );


    // ========================================
    // FILTER ACTION
    // ========================================

    if (action) {

        query =
            query.eq(
                'action',
                action
            );

    }


    // ========================================
    // FILTER USER
    // ========================================

    if (user) {

        query =
            query.or(
                `full_name.ilike.%${user}%,member_id.ilike.%${user}%`,
                {
                    referencedTable:
                        'profiles'
                }
            );

    }


    // ========================================
    // ORDER + PAGINATION
    // ========================================

    const {
        data,
        error,
        count
    } = await query
        .order(
            'created_at',
            {
                ascending: false
            }
        )
        .range(
            from,
            to
        );


    if (error) {

        console.error(
            'ERROR getActivityLogs:',
            error
        );

        throw error;

    }


    const total =
        count || 0;

    const totalPages =
        Math.max(
            1,
            Math.ceil(
                total / limit
            )
        );


    return {

        logs:
            data || [],

        page,

        totalPages,

        total,

        limit,

        user,

        action

    };

}

async function getActivityLogStatistics(
    period = 'bulan'
) {

    // ========================================
    // TENTUKAN PERIODE
    // ========================================

    const now = new Date();

    let startDate = null;

    if (period === 'hari') {

        startDate = new Date(
            now.getFullYear(),
            now.getMonth(),
            now.getDate()
        );

    }

    else if (period === 'minggu') {

        startDate = new Date(
            now.getTime() -
            (7 * 24 * 60 * 60 * 1000)
        );

    }

    else if (period === 'bulan') {

        startDate = new Date(
            now.getFullYear(),
            now.getMonth(),
            1
        );

    }


    // ========================================
    // QUERY SUPABASE
    // ========================================

    let query =
        supabase
            .from('activity_logs')
            .select(
                `
                action,
                user_id,
                created_at
                `
            );


    // ========================================
    // FILTER WAKTU
    // ========================================

    if (startDate) {

        query =
            query.gte(
                'created_at',
                startDate.toISOString()
            );

    }


    const {
        data,
        error
    } = await query;


    if (error) {

        console.error(
            'ERROR getActivityLogStatistics:',
            error
        );

        throw error;

    }


    const logs =
        data || [];


    // ========================================
    // HITUNG TOTAL AKTIVITAS
    // ========================================

    const totalActivities =
        logs.length;


    // ========================================
    // HITUNG PER ACTION
    // ========================================

    const actionStatistics = {};


    for (const log of logs) {

        const action =
            log.action ||
            'UNKNOWN';


        if (
            !actionStatistics[action]
        ) {

            actionStatistics[action] = 0;

        }


        actionStatistics[action]++;

    }


    // ========================================
    // URUTKAN ACTION
    // TERBANYAK → TERSEDIKIT
    // ========================================

    const sortedActions =
        Object.entries(
            actionStatistics
        )
        .sort(
            (a, b) =>
                b[1] - a[1]
        );


    // ========================================
    // HITUNG USER AKTIF
    // ========================================

    const uniqueUsers =
        new Set(
            logs
                .map(
                    log =>
                        log.user_id
                )
                .filter(Boolean)
        );


    // ========================================
    // ACTION TERBANYAK
    // ========================================

    const mostActiveAction =
        sortedActions.length
            ? sortedActions[0]
            : null;


    return {

        period,

        totalActivities,

        totalUsers:
            uniqueUsers.size,

        actions:
            sortedActions,

        mostActiveAction,

        startDate

    };

}



module.exports = {
    getActivityLogs,
    getActivityLogStatistics
};
