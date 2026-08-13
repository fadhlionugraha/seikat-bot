// ========================================
// KONFIGURASI FIELD EXPORT
// ========================================
//
// File ini menjadi pusat konfigurasi seluruh
// field yang boleh digunakan oleh fitur /export.
//
// Jangan mengambil nama kolom secara otomatis
// dari database. Gunakan daftar di sini agar
// administrator memiliki kontrol terhadap data
// yang dapat diekspor.
// ========================================


const exportFields = {

    // ========================================
    // IDENTITAS
    // ========================================

    identitas: {

        key: 'identitas',

        label: '👤 Identitas',

        description:
            'Data identitas dasar alumni.',

        sensitive: false,

        fields: [

            {
                key: 'member_id',
                label: 'Member ID',
                sensitive: false
            },

            {
                key: 'full_name',
                label: 'Nama Lengkap',
                sensitive: false
            },

            {
                key: 'generation',
                label: 'Angkatan',
                sensitive: false
            },

            {
                key: 'gender',
                label: 'Jenis Kelamin',
                sensitive: false
            },

            {
                key: 'birth_place',
                label: 'Tempat Lahir',
                sensitive: true
            },

            {
                key: 'birth_date',
                label: 'Tanggal Lahir',
                sensitive: true
            }

        ]
    },


    // ========================================
    // KONTAK
    // ========================================

    kontak: {

        key: 'kontak',

        label: '📞 Kontak',

        description:
            'Informasi kontak dan profil profesional.',

        sensitive: true,

        fields: [

            {
                key: 'phone',
                label: 'Nomor Telepon',
                sensitive: true
            },

            {
                key: 'email',
                label: 'Email',
                sensitive: true
            },

            {
                key: 'linkedin_url',
                label: 'LinkedIn',
                sensitive: false
            }

        ]
    },


    // ========================================
    // PENDIDIKAN
    // ========================================

    pendidikan: {

        key: 'pendidikan',

        label: '🎓 Pendidikan',

        description:
            'Riwayat dan pendidikan saat ini.',

        sensitive: false,

        fields: [

            {
                key: 'education_level',
                label: 'Jenjang Pendidikan',
                sensitive: false
            },

            {
                key: 'university',
                label: 'Universitas',
                sensitive: false
            },

            {
                key: 'faculty',
                label: 'Fakultas',
                sensitive: false
            },

            {
                key: 'major',
                label: 'Jurusan',
                sensitive: false
            },

            {
                key: 'current_education_level',
                label: 'Jenjang Pendidikan Saat Ini',
                sensitive: false
            },

            {
                key: 'current_university',
                label: 'Universitas Saat Ini',
                sensitive: false
            }

        ]
    },


    // ========================================
    // DOMISILI
    // ========================================

    domisili: {

        key: 'domisili',

        label: '📍 Domisili',

        description:
            'Informasi lokasi tempat tinggal alumni.',

        sensitive: true,

        fields: [

            {
                key: 'domicile_country',
                label: 'Negara',
                sensitive: false
            },

            {
                key: 'domicile_province',
                label: 'Provinsi',
                sensitive: false
            },

            {
                key: 'domicile_city',
                label: 'Kota/Kabupaten',
                sensitive: false
            }

        ]
    },


    // ========================================
    // PEKERJAAN
    // ========================================

    pekerjaan: {

        key: 'pekerjaan',

        label: '💼 Pekerjaan',

        description:
            'Informasi pekerjaan alumni.',

        sensitive: false,

        fields: [

            {
                key: 'industry_sector',
                label: 'Sektor Industri',
                sensitive: false
            },

            {
                key: 'job_type',
                label: 'Jenis Pekerjaan',
                sensitive: false
            },

            {
                key: 'job_position',
                label: 'Posisi Pekerjaan',
                sensitive: false
            },

            {
                key: 'company_name',
                label: 'Nama Perusahaan',
                sensitive: false
            }

        ]
    },


    // ========================================
    // BISNIS
    // ========================================

    bisnis: {

        key: 'bisnis',

        label: '🏢 Bisnis',

        description:
            'Informasi bisnis atau usaha alumni.',

        sensitive: false,

        fields: [

            {
                key: 'has_business',
                label: 'Memiliki Bisnis',
                sensitive: false
            },

            {
                key: 'business_name',
                label: 'Nama Bisnis',
                sensitive: false
            },

            {
                key: 'business_desc',
                label: 'Deskripsi Bisnis',
                sensitive: false
            },

            {
                key: 'business_field',
                label: 'Bidang Bisnis',
                sensitive: false
            },

            {
                key: 'business_position',
                label: 'Posisi Dalam Bisnis',
                sensitive: false
            },

            {
                key: 'business_location',
                label: 'Lokasi Bisnis',
                sensitive: false
            }

        ]
    },


    // ========================================
    // MINAT
    // ========================================

    minat: {

        key: 'minat',

        label: '🎯 Minat',

        description:
            'Informasi minat dan aktivitas alumni.',

        sensitive: false,

        fields: [

            {
                key: 'hobbies',
                label: 'Hobi',
                sensitive: false
            },

            {
                key: 'interests',
                label: 'Minat',
                sensitive: false
            },

            {
                key: 'communities',
                label: 'Komunitas',
                sensitive: false
            }

        ]
    },


    // ========================================
    // ADMINISTRATOR
    // ========================================

    administrator: {

        key: 'administrator',

        label: '⚙️ Administrator',

        description:
            'Informasi internal untuk kebutuhan administrasi.',

        sensitive: true,

        fields: [

            {
                key: 'account_status',
                label: 'Status Akun',
                sensitive: false
            },

            {
                key: 'role',
                label: 'Role',
                sensitive: true
            },

            {
                key: 'is_verifier',
                label: 'Verifier',
                sensitive: true
            },

            {
                key: 'consecutive_absences',
                label: 'Ketidakhadiran Berturut-turut',
                sensitive: true
            },

            {
                key: 'last_read_inbox',
                label: 'Terakhir Membaca Inbox',
                sensitive: true
            },

            {
                key: 'managed_provinces',
                label: 'Provinsi yang Dikelola',
                sensitive: true
            },

            {
                key: 'created_at',
                label: 'Tanggal Dibuat',
                sensitive: false
            },

            {
                key: 'updated_at',
                label: 'Terakhir Diperbarui',
                sensitive: false
            }

        ]
    },


    // ========================================
    // DATA SENSITIF
    // ========================================
    //
    // Kategori khusus untuk data yang memiliki
    // risiko privasi lebih tinggi.
    //
    // Field di sini boleh juga terdapat di
    // kategori lain. Ini bukan duplikasi data
    // pada database, hanya shortcut pemilihan.
    // ========================================

    sensitif: {

        key: 'sensitif',

        label: '🔐 Data Sensitif',

        description:
            'Data pribadi yang memerlukan perhatian khusus.',

        sensitive: true,

        fields: [

            {
                key: 'phone',
                label: 'Nomor Telepon',
                sensitive: true
            },

            {
                key: 'email',
                label: 'Email',
                sensitive: true
            },

            {
                key: 'birth_place',
                label: 'Tempat Lahir',
                sensitive: true
            },

            {
                key: 'birth_date',
                label: 'Tanggal Lahir',
                sensitive: true
            }

        ]
    }

};


// ========================================
// HELPER
// ========================================


/**
 * Mendapatkan semua kategori export.
 */
function getCategories() {

    return Object.values(exportFields);

}


/**
 * Mendapatkan kategori berdasarkan key.
 */
function getCategory(categoryKey) {

    return exportFields[categoryKey] || null;

}


/**
 * Mendapatkan seluruh field yang tersedia.
 *
 * Field yang sama pada beberapa kategori
 * hanya dikembalikan satu kali.
 */
function getAllFields() {

    const fields = new Map();

    for (const category of getCategories()) {

        for (const field of category.fields) {

            if (!fields.has(field.key)) {

                fields.set(
                    field.key,
                    field
                );

            }

        }

    }

    return Array.from(
        fields.values()
    );

}


/**
 * Mendapatkan field berdasarkan key.
 */
function getField(fieldKey) {

    return getAllFields().find(
        field =>
            field.key === fieldKey
    ) || null;

}


/**
 * Memeriksa apakah field tersedia.
 */
function isValidField(fieldKey) {

    return Boolean(
        getField(fieldKey)
    );

}


/**
 * Memeriksa apakah field termasuk
 * data sensitif.
 */
function isSensitiveField(fieldKey) {

    const field =
        getField(fieldKey);

    return field
        ? field.sensitive === true
        : false;

}


module.exports = {

    exportFields,

    getCategories,

    getCategory,

    getAllFields,

    getField,

    isValidField,

    isSensitiveField

};