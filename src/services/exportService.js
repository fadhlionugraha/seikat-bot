const supabase = require('../supabase');

const {
    getField,
    isValidField,
    isSensitiveField
} = require('../utils/exportFields');


// ========================================
// VALIDASI FIELD
// ========================================

function validateFields(fields = []) {

    if (!Array.isArray(fields)) {

        throw new Error(
            'Daftar field harus berupa array.'
        );

    }


    if (fields.length === 0) {

        throw new Error(
            'Tidak ada field yang dipilih.'
        );

    }


    // ====================================
    // DEDUPLIKASI
    // ====================================

    const uniqueFields = [
        ...new Set(fields)
    ];


    // ====================================
    // CEK FIELD
    // ====================================

    for (const field of uniqueFields) {

        if (!isValidField(field)) {

            throw new Error(
                `Field export tidak valid: ${field}`
            );

        }

    }


    return uniqueFields;

}


// ========================================
// VALIDASI FIELD SENSITIF
// ========================================
//
// Digunakan untuk memastikan service mengetahui
// apakah export mengandung data sensitif.
//
// Pengecekan role Discord akan dilakukan
// di command /export.
//
// ========================================

function getSensitiveFields(fields = []) {

    const uniqueFields = [
        ...new Set(fields)
    ];


    return uniqueFields.filter(
        field =>
            isSensitiveField(field)
    );

}


// ========================================
// INFORMASI FIELD
// ========================================

function getFieldInformation(fields = []) {

    const uniqueFields = validateFields(
        fields
    );


    return uniqueFields.map(
        fieldKey => {

            const field =
                getField(fieldKey);


            return {

                key: field.key,

                label: field.label,

                sensitive:
                    field.sensitive === true

            };

        }
    );

}


// ========================================
// MEMBUAT SELECT QUERY
// ========================================
//
// Supabase membutuhkan daftar kolom:
//
// .select('member_id,full_name,email')
//
// Kita membangun string tersebut dari
// field yang dipilih administrator.
//
// ========================================

function buildSelectQuery(fields = []) {

    const uniqueFields = validateFields(
        fields
    );


    return uniqueFields.join(',');
}


// ========================================
// FILTER EXPORT
// ========================================
//
// filters:
//
// {
//     accountStatus: 'Active',
//     generation: '2022',
//     startDate: '2026-07-01',
//     endDate: '2026-08-01'
// }
//
// Semua filter bersifat optional.
//
// ========================================

function applyFilters(query, filters = {}) {


    // ====================================
    // ACCOUNT STATUS
    // ====================================

    if (
        filters.accountStatus &&
        filters.accountStatus !== 'ALL'
    ) {

        query =
            query.eq(
                'account_status',
                filters.accountStatus
            );

    }


    // ====================================
    // ANGKATAN
    // ====================================

    if (
        filters.generation &&
        filters.generation !== 'ALL'
    ) {

        query =
            query.eq(
                'generation',
                filters.generation
            );

    }


    // ====================================
    // TANGGAL MULAI
    // ====================================

    if (filters.startDate) {

        query =
            query.gte(
                'created_at',
                filters.startDate
            );

    }


    // ====================================
    // TANGGAL SELESAI
    // ====================================

    if (filters.endDate) {

        query =
            query.lt(
                'created_at',
                filters.endDate
            );

    }


    return query;

}


// ========================================
// MENGAMBIL DATA EXPORT
// ========================================

async function getExportData(
    fields = [],
    filters = {}
) {

    // ====================================
    // VALIDASI FIELD
    // ====================================

    const validatedFields =
        validateFields(fields);


    // ====================================
    // BUILD SELECT
    // ====================================

    const selectQuery =
        buildSelectQuery(
            validatedFields
        );


    // ====================================
    // QUERY SUPABASE
    // ====================================

    let query =
        supabase
            .from('profiles')
            .select(selectQuery);


    // ====================================
    // FILTER
    // ====================================

    query =
        applyFilters(
            query,
            filters
        );


    // ====================================
    // ORDER
    // ====================================

    query =
        query.order(
            'created_at',
            {
                ascending: false
            }
        );


    // ====================================
    // EXECUTE
    // ====================================

    const {
        data,
        error
    } = await query;


    // ====================================
    // ERROR
    // ====================================

    if (error) {

        console.error(
            'Error getExportData:',
            error
        );

        throw error;

    }


    return {

        data:
            data || [],

        fields:
            validatedFields,

        total:
            data
                ? data.length
                : 0

    };

}


// ========================================
// ESCAPE CSV
// ========================================
//
// CSV perlu menangani:
//
// comma
// quote
// newline
//
// Contoh:
//
// Nama,Deskripsi
//
// menjadi:
//
// "Nama","Deskripsi, panjang"
// ========================================

function escapeCsvValue(value) {


    // ====================================
    // NULL / UNDEFINED
    // ====================================

    if (
        value === null ||
        value === undefined
    ) {

        return '';

    }


    // ====================================
    // ARRAY
    // ====================================

    if (Array.isArray(value)) {

        value =
            value.join(', ');

    }


    // ====================================
    // OBJECT
    // ====================================

    else if (
        typeof value === 'object'
    ) {

        try {

            value =
                JSON.stringify(value);

        } catch {

            value =
                String(value);

        }

    }


    // ====================================
    // STRING
    // ====================================

    value =
        String(value);


    // ====================================
    // CSV INJECTION PROTECTION
    // ====================================
    //
    // Nilai yang dimulai dengan:
    //
    // =
    // +
    // -
    // @
    //
    // dapat dianggap formula oleh Excel.
    //
    // Kita tambahkan apostrophe.
    //
    // ====================================

    if (
        value.startsWith('=') ||
        value.startsWith('+') ||
        value.startsWith('-') ||
        value.startsWith('@')
    ) {

        value =
            `'${value}`;

    }


    // ====================================
    // ESCAPE QUOTE
    // ====================================

    value =
        value.replace(
            /"/g,
            '""'
        );


    // ====================================
    // WRAP CSV
    // ====================================

    return `"${value}"`;

}


// ========================================
// MEMBUAT HEADER CSV
// ========================================

function buildCsvHeader(fields = []) {

    const information =
        getFieldInformation(
            fields
        );


    return information
        .map(
            field =>
                escapeCsvValue(
                    field.label
                )
        )
        .join(',');

}


// ========================================
// MEMBUAT ROW CSV
// ========================================

function buildCsvRow(
    profile,
    fields = []
) {

    return fields
        .map(
            field => {

                return escapeCsvValue(
                    profile[field]
                );

            }
        )
        .join(',');

}


// ========================================
// MEMBUAT CSV
// ========================================

function generateCsv(
    data = [],
    fields = []
) {

    const validatedFields =
        validateFields(
            fields
        );


    // ====================================
    // HEADER
    // ====================================

    const header =
        buildCsvHeader(
            validatedFields
        );


    // ====================================
    // ROW
    // ====================================

    const rows =
        data.map(
            profile =>
                buildCsvRow(
                    profile,
                    validatedFields
                )
        );


    // ====================================
    // CSV
    // ====================================

    return [
        header,
        ...rows
    ].join('\r\n');

}


// ========================================
// CSV BUFFER
// ========================================
//
// Discord dapat mengirim Buffer sebagai
// attachment.
//
// ========================================

function generateCsvBuffer(
    data = [],
    fields = []
) {

    const csv =
        generateCsv(
            data,
            fields
        );


    // BOM UTF-8
    //
    // Membantu Excel membaca karakter
    // Bahasa Indonesia dengan benar.

    return Buffer.from(
        '\uFEFF' + csv,
        'utf8'
    );

}


// ========================================
// RINGKASAN EXPORT
// ========================================

function getExportSummary(
    data = [],
    fields = [],
    filters = {}
) {

    const validatedFields =
        validateFields(
            fields
        );


    const sensitiveFields =
        getSensitiveFields(
            validatedFields
        );


    return {

        totalData:
            data.length,

        totalFields:
            validatedFields.length,

        fields:
            validatedFields,

        sensitiveFields,

        hasSensitiveData:
            sensitiveFields.length > 0,

        filters: {

            accountStatus:
                filters.accountStatus ||
                'ALL',

            generation:
                filters.generation ||
                'ALL',

            startDate:
                filters.startDate ||
                null,

            endDate:
                filters.endDate ||
                null

        }

    };

}


// ========================================
// NAMA FILE
// ========================================

function generateFileName() {

    const now =
        new Date();


    const year =
        now.getFullYear();


    const month =
        String(
            now.getMonth() + 1
        ).padStart(2, '0');


    const day =
        String(
            now.getDate()
        ).padStart(2, '0');


    const hour =
        String(
            now.getHours()
        ).padStart(2, '0');


    const minute =
        String(
            now.getMinutes()
        ).padStart(2, '0');


    const second =
        String(
            now.getSeconds()
        ).padStart(2, '0');


    return (
        `export_alumni_` +
        `${year}${month}${day}_` +
        `${hour}${minute}${second}.csv`
    );

}


// ========================================
// EXPORT
// ========================================

module.exports = {

    validateFields,

    getSensitiveFields,

    getFieldInformation,

    buildSelectQuery,

    applyFilters,

    getExportData,

    escapeCsvValue,

    buildCsvHeader,

    buildCsvRow,

    generateCsv,

    generateCsvBuffer,

    getExportSummary,

    generateFileName

};