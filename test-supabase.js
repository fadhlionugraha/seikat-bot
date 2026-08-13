require('dotenv').config();

const {
    createClient
} = require('@supabase/supabase-js');

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_KEY
);


async function test() {

    console.log('Testing Supabase...');
    console.log(
        'URL:',
        process.env.SUPABASE_URL
    );

    const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .limit(5);

    console.log('DATA:');
    console.log(data);

    console.log('ERROR:');
    console.log(error);

}

test();