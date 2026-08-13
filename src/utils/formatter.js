// ==================================================
// FORMAT ANGKA
// ==================================================

function formatNumber(number) {

    return new Intl.NumberFormat(
        'id-ID'
    ).format(number || 0);
}


// ==================================================
// FORMAT TANGGAL
// ==================================================

function formatDate(date) {

    if (!date) {
        return '-';
    }

    return new Intl.DateTimeFormat(
        'id-ID',
        {
            dateStyle: 'medium',
            timeZone: 'Asia/Jakarta'
        }
    ).format(new Date(date));
}


// ==================================================
// FORMAT BULAN
// ==================================================

function formatMonth(month) {

    const [year, monthNumber] =
        month.split('-');

    const date = new Date(
        Number(year),
        Number(monthNumber) - 1,
        1
    );

    return new Intl.DateTimeFormat(
        'id-ID',
        {
            month: 'long',
            year: 'numeric'
        }
    ).format(date);
}


// ==================================================
// EXPORT
// ==================================================

module.exports = {

    formatNumber,

    formatDate,

    formatMonth

};