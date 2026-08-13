require('dotenv').config();

const {
    checkSupabase,
    getProfilesCount,
    getActivityLogsCount
} =
    require('./src/services/healthService');


async function test() {

    console.log(
        'Testing Supabase...'
    );


    const connection =
        await checkSupabase();


    console.log(
        'Connection:',
        connection
    );


    if (
        connection.status !== 'ok'
    ) {

        return;

    }


    const profiles =
        await getProfilesCount();


    const logs =
        await getActivityLogsCount();


    console.log(
        'Profiles:',
        profiles
    );


    console.log(
        'Activity Logs:',
        logs
    );

}


test();