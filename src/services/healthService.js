const supabase =
    require('../supabase');


// ========================================
// CHECK SUPABASE
// ========================================

async function checkSupabase() {

    const start =
        Date.now();

    try {

        const {
            error
        } =
            await supabase
                .from('profiles')
                .select(
                    'id',
                    {
                        count: 'exact',
                        head: true
                    }
                );


        const responseTime =
            Date.now() - start;


        if (error) {

            return {

                status: 'error',

                responseTime,

                message:
                    error.message

            };

        }


        return {

            status: 'ok',

            responseTime,

            message:
                'Supabase terhubung'

        };


    } catch (error) {

        return {

            status: 'error',

            responseTime:
                Date.now() - start,

            message:
                error.message

        };

    }

}


// ========================================
// COUNT PROFILES
// ========================================

async function getProfilesCount() {

    const {
        count,
        error
    } =
        await supabase
            .from('profiles')
            .select(
                'id',
                {
                    count: 'exact',
                    head: true
                }
            );


    if (error) {

        throw error;

    }


    return count || 0;

}


// ========================================
// COUNT ACTIVITY LOGS
// ========================================

async function getActivityLogsCount() {

    const {
        count,
        error
    } =
        await supabase
            .from('activity_logs')
            .select(
                'id',
                {
                    count: 'exact',
                    head: true
                }
            );


    if (error) {

        throw error;

    }


    return count || 0;

}


module.exports = {

    checkSupabase,
    getProfilesCount,
    getActivityLogsCount

};