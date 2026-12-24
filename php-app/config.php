<?php
/**
 * Konfigurasi Aplikasi Silsilah Keluarga (Edisi PHP 8.x untuk aaPanel)
 *
 * MODE DEFAULT: 'json'
 * - Langsung berjalan tanpa perlu membuat database MySQL terlebih dahulu!
 * - Data tersimpan otomatis dan aman di folder ./data/db.json
 *
 * MODE MYSQL (Opsional):
 * - Ubah 'storage' menjadi 'mysql', buat database di aaPanel -> Databases,
 *   lalu isi host, dbname, user, dan pass di bawah ini.
 */

return [
    'app_name' => 'Silsilah Keluarga',
    'storage'  => 'json', // Pilihan: 'json' atau 'mysql'

    // Path file JSON saat menggunakan mode 'json'
    'json_file' => __DIR__ . '/data/db.json',

    // Folder penyimpanan foto unggahan galeri
    'upload_dir' => __DIR__ . '/uploads',

    // Konfigurasi MySQL (hanya digunakan jika storage === 'mysql')
    'mysql' => [
        'host'    => '127.0.0.1',
        'port'    => 3306,
        'dbname'  => 'silsilah_keluarga',
        'user'    => 'silsilah_user',
        'pass'    => 'GantiPasswordKuatDiSini',
        'charset' => 'utf8mb4',
    ],

    // Pengaturan sesi login
    'session_name' => 'silsilah_session',
    'timezone'     => 'Asia/Jakarta',
];
