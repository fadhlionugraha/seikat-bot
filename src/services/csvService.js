const {
    createObjectCsvStringifier
} = require('csv-writer');


// ========================================
// GENERATE CSV
// ========================================

function generateCSV(
    data,
    fields,
    labels
) {

    // ==============================
    // HEADER
    // ==============================

    const header =
        fields.map(
            field => ({

                id: field,

                title:
                    labels[field] ||
                    field

            })
        );


    // ==============================
    // CSV STRINGIFIER
    // ==============================

    const csvStringifier =
        createObjectCsvStringifier({

            header

        });


    // ==============================
    // HEADER + DATA
    // ==============================

    const csv =
        csvStringifier
            .getHeaderString() +

        csvStringifier
            .stringifyRecords(
                data
            );


    return csv;
}


module.exports = {

    generateCSV

};