<?php
/**
 * REST API Router — Silsilah Keluarga (Edisi PHP 8.x)
 */

require_once __DIR__ . '/includes/auth.php';
silsilah_start_session();

$action = trim($_GET['action'] ?? '');
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$db = db_load();
$user = current_user($db);

// 1. Export SQL dump langsung
if ($action === 'export_sql') {
    $sql = silsilah_export_sql($db);
    header('Content-Type: application/sql; charset=utf-8');
    header('Content-Disposition: attachment; filename="database_silsilah_aapanel.sql"');
    echo $sql;
    exit;
}

// 2. Bootstrap data awal
if ($action === 'bootstrap') {
    $cfg = silsilah_config();
    json_response([
        'familyName'   => $db['familyName'] ?? 'Keluarga Besar Tranggana',
        'familyMotto'  => $db['familyMotto'] ?? '',
        'storageMode'  => $cfg['storage'] ?? 'json',
        'regions'      => $db['regions'] ?? [],
        'members'      => $db['members'] ?? [],
        'committee'    => $db['committee'] ?? [],
        'gallery'      => $db['gallery'] ?? [],
        'events'       => $db['events'] ?? [],
        'activityLogs' => $db['activityLogs'] ?? [],
        'users'        => array_map('strip_user', $db['users'] ?? []),
        'currentUser'  => $user,
    ]);
}

$body = read_json_body();

// 3. Login
if ($action === 'login' && $method === 'POST') {
    $email = strtolower(trim($body['email'] ?? ''));
    $pass = (string)($body['password'] ?? '');
    foreach ($db['users'] as &$u) {
        if (strtolower($u['email']) === $email) {
            if (!password_verify($pass, $u['passwordHash'])) {
                json_response(['error' => 'Email atau kata sandi tidak sesuai.'], 401);
            }
            if (empty($u['isActive'])) {
                json_response(['error' => 'Akun sedang dinonaktifkan oleh Admin Pusat.'], 403);
            }
            $u['lastLogin'] = date('c');
            $_SESSION['user_id'] = $u['id'];
            db_save($db);
            json_response(['user' => strip_user($u)]);
        }
    }
    json_response(['error' => 'Email atau kata sandi tidak sesuai.'], 401);
}

// 4. Logout
if ($action === 'logout') {
    $_SESSION = [];
    session_destroy();
    json_response(['ok' => true]);
}

// 5. Request Password Reset
if ($action === 'request_reset' && $method === 'POST') {
    $email = strtolower(trim($body['email'] ?? ''));
    foreach ($db['users'] as $u) {
        if (strtolower($u['email']) === $email) {
            $code = (string)random_int(100000, 999999);
            $db['passwordResets'][] = [
                'id' => 'rst-' . time(),
                'userId' => $u['id'],
                'email' => $u['email'],
                'code' => $code,
                'expiresAt' => time() + 1800,
                'used' => false,
            ];
            db_log($db, 'Sistem Pemulihan', 'Membuat kode reset kata sandi untuk', $u['name']);
            db_save($db);
            json_response([
                'message' => 'Kode pemulihan berhasil dibuat (berlaku 30 menit).',
                'recoveryCode' => $code,
            ]);
        }
    }
    json_response(['error' => 'Email akun keluarga tidak ditemukan.'], 404);
}

// 6. Confirm Password Reset
if ($action === 'confirm_reset' && $method === 'POST') {
    $email = strtolower(trim($body['email'] ?? ''));
    $code = trim($body['code'] ?? '');
    $newPass = (string)($body['newPassword'] ?? '');
    if (strlen($newPass) < 6) {
        json_response(['error' => 'Kata sandi baru minimal 6 karakter.'], 400);
    }
    $foundResetIdx = null;
    for ($i = count($db['passwordResets'] ?? []) - 1; $i >= 0; $i--) {
        $r = $db['passwordResets'][$i];
        if (strtolower($r['email']) === $email && $r['code'] === $code && empty($r['used'])) {
            $foundResetIdx = $i;
            break;
        }
    }
    if ($foundResetIdx === null || ($db['passwordResets'][$foundResetIdx]['expiresAt'] ?? 0) < time()) {
        json_response(['error' => 'Kode pemulihan tidak valid atau sudah kedaluwarsa.'], 400);
    }
    $targetUid = $db['passwordResets'][$foundResetIdx]['userId'];
    foreach ($db['users'] as &$u) {
        if ($u['id'] === $targetUid) {
            $u['passwordHash'] = password_hash($newPass, PASSWORD_DEFAULT);
            $db['passwordResets'][$foundResetIdx]['used'] = true;
            db_log($db, $u['name'], 'Mengatur ulang kata sandi akun', $u['email']);
            db_save($db);
            json_response(['message' => 'Kata sandi berhasil diperbarui. Silakan masuk.']);
        }
    }
    json_response(['error' => 'Akun tidak ditemukan.'], 404);
}

// 7. RSVP Acara (boleh tanpa login agar anggota mudah konfirmasi)
if ($action === 'toggle_rsvp' && $method === 'POST') {
    $id = trim($body['id'] ?? '');
    $attending = !isset($body['attending']) || (bool)$body['attending'];
    foreach ($db['events'] as &$evt) {
        if ($evt['id'] === $id) {
            $evt['rsvpCount'] = max(0, (int)($evt['rsvpCount'] ?? 0) + ($attending ? 1 : -1));
            db_save($db);
            json_response($evt);
        }
    }
    json_response(['error' => 'Acara tidak ditemukan.'], 404);
}

// --- Semua aksi di bawah ini wajib login ---
if (!$user) {
    json_response(['error' => 'Silakan masuk akun terlebih dahulu untuk menyimpan perubahan.'], 401);
}

// 8. Simpan/Perbarui Anggota
if ($action === 'save_member' && $method === 'POST') {
    $id = trim($body['id'] ?? '');
    $fullName = trim($body['fullName'] ?? '');
    $regionId = trim($body['regionId'] ?? '');
    if ($fullName === '' || $regionId === '') {
        json_response(['error' => 'Nama lengkap dan wilayah wajib diisi.'], 400);
    }

    if ($id === '') {
        if ($user['role'] === 'koordinator_wilayah' && ($user['regionId'] ?? '') !== $regionId) {
            json_response(['error' => 'Koordinator Wilayah hanya dapat menambah data pada wilayah binaannya.'], 403);
        }
        $now = date('c');
        $newId = 'm-' . time() . '-' . random_int(10, 99);
        $spouseId = !empty($body['spouseId']) ? trim($body['spouseId']) : null;
        $isAlive = !isset($body['isAlive']) || (bool)$body['isAlive'];
        $member = [
            'id' => $newId,
            'fullName' => $fullName,
            'nickname' => trim($body['nickname'] ?? '') ?: explode(' ', $fullName)[0],
            'gender' => ($body['gender'] ?? 'L') === 'P' ? 'P' : 'L',
            'birthYear' => (int)($body['birthYear'] ?? date('Y')),
            'birthPlace' => trim($body['birthPlace'] ?? ''),
            'isAlive' => $isAlive,
            'deathYear' => (!$isAlive && !empty($body['deathYear'])) ? (int)$body['deathYear'] : null,
            'generation' => max(1, (int)($body['generation'] ?? 3)),
            'lineageSide' => in_array($body['lineageSide'] ?? '', ['sendiri', 'mertua', 'menantu'], true) ? $body['lineageSide'] : 'sendiri',
            'fatherId' => !empty($body['fatherId']) ? trim($body['fatherId']) : null,
            'motherId' => !empty($body['motherId']) ? trim($body['motherId']) : null,
            'spouseId' => $spouseId,
            'regionId' => $regionId,
            'occupation' => trim($body['occupation'] ?? ''),
            'phone' => trim($body['phone'] ?? ''),
            'address' => trim($body['address'] ?? ''),
            'bio' => trim($body['bio'] ?? ''),
            'verificationStatus' => in_array($user['role'], ['admin_pusat', 'koordinator_wilayah'], true) ? 'terverifikasi' : 'menunggu',
            'verifiedBy' => in_array($user['role'], ['admin_pusat', 'koordinator_wilayah'], true) ? $user['name'] : null,
            'createdAt' => $now,
            'updatedAt' => $now,
        ];
        if ($spouseId) {
            foreach ($db['members'] as &$m) {
                if ($m['id'] === $spouseId) $m['spouseId'] = $newId;
            }
            unset($m);
        }
        $linkAsParentOfId = trim($body['linkAsParentOfId'] ?? '');
        if ($linkAsParentOfId !== '') {
            foreach ($db['members'] as &$m) {
                if ($m['id'] === $linkAsParentOfId) {
                    if ($member['gender'] === 'L') {
                        $m['fatherId'] = $newId;
                    } else {
                        $m['motherId'] = $newId;
                    }
                    $m['updatedAt'] = $now;
                }
            }
            unset($m);
        }
        $db['members'][] = $member;
        db_log($db, $user['name'], 'Menambahkan anggota baru', $fullName);
        db_save($db);
        json_response($member, 201);
    }

    // Update existing
    foreach ($db['members'] as &$existing) {
        if ($existing['id'] === $id) {
            if ($user['role'] === 'koordinator_wilayah' && ($user['regionId'] ?? '') !== $existing['regionId']) {
                json_response(['error' => 'Koordinator hanya dapat mengubah anggota dalam wilayah binaannya.'], 403);
            }
            if ($user['role'] === 'anggota' && ($user['memberId'] ?? '') !== $existing['id']) {
                json_response(['error' => 'Anggota hanya dapat mengubah profil pribadinya sendiri.'], 403);
            }
            $oldSpouse = $existing['spouseId'] ?? null;
            $newSpouse = !empty($body['spouseId']) ? trim($body['spouseId']) : null;
            $isAlive = isset($body['isAlive']) ? (bool)$body['isAlive'] : !empty($existing['isAlive']);

            $existing['fullName'] = $fullName;
            $existing['nickname'] = trim($body['nickname'] ?? '') ?: $existing['nickname'];
            $existing['gender'] = ($body['gender'] ?? $existing['gender']) === 'P' ? 'P' : 'L';
            $existing['birthYear'] = (int)($body['birthYear'] ?? $existing['birthYear']);
            $existing['birthPlace'] = trim($body['birthPlace'] ?? ($existing['birthPlace'] ?? ''));
            $existing['isAlive'] = $isAlive;
            $existing['deathYear'] = (!$isAlive && !empty($body['deathYear'])) ? (int)$body['deathYear'] : null;
            $existing['generation'] = max(1, (int)($body['generation'] ?? $existing['generation']));
            $existing['lineageSide'] = in_array($body['lineageSide'] ?? '', ['sendiri', 'mertua', 'menantu'], true) ? $body['lineageSide'] : $existing['lineageSide'];
            $existing['fatherId'] = !empty($body['fatherId']) ? trim($body['fatherId']) : null;
            $existing['motherId'] = !empty($body['motherId']) ? trim($body['motherId']) : null;
            $existing['spouseId'] = $newSpouse;
            $existing['regionId'] = $regionId;
            $existing['occupation'] = trim($body['occupation'] ?? '');
            $existing['phone'] = trim($body['phone'] ?? '');
            $existing['address'] = trim($body['address'] ?? '');
            $existing['bio'] = trim($body['bio'] ?? '');
            if (in_array($user['role'], ['admin_pusat', 'koordinator_wilayah'], true) &&
                in_array($body['verificationStatus'] ?? '', ['terverifikasi', 'menunggu', 'perlu_revisi'], true)) {
                $existing['verificationStatus'] = $body['verificationStatus'];
                if ($body['verificationStatus'] === 'terverifikasi') {
                    $existing['verifiedBy'] = $user['name'];
                }
            }
            $existing['updatedAt'] = date('c');

            if ($oldSpouse !== $newSpouse) {
                foreach ($db['members'] as &$m) {
                    if ($oldSpouse && $m['id'] === $oldSpouse && ($m['spouseId'] ?? null) === $id) $m['spouseId'] = null;
                    if ($newSpouse && $m['id'] === $newSpouse) $m['spouseId'] = $id;
                }
            }
            db_log($db, $user['name'], 'Memperbarui data anggota', $fullName);
            db_save($db);
            json_response($existing);
        }
    }
    json_response(['error' => 'Anggota tidak ditemukan.'], 404);
}

// 9. Verifikasi Anggota
if ($action === 'verify_member' && $method === 'POST') {
    $id = trim($body['id'] ?? '');
    foreach ($db['members'] as &$m) {
        if ($m['id'] === $id) {
            if ($user['role'] === 'anggota') {
                json_response(['error' => 'Hanya Admin Pusat atau Koordinator Wilayah yang dapat memverifikasi data.'], 403);
            }
            if ($user['role'] === 'koordinator_wilayah' && ($user['regionId'] ?? '') !== $m['regionId']) {
                json_response(['error' => 'Anda hanya dapat memverifikasi anggota pada wilayah binaan Anda.'], 403);
            }
            $m['verificationStatus'] = 'terverifikasi';
            $m['verifiedBy'] = $user['name'];
            $m['updatedAt'] = date('c');
            db_log($db, $user['name'], 'Memverifikasi profil', $m['fullName']);
            db_save($db);
            json_response($m);
        }
    }
    json_response(['error' => 'Anggota tidak ditemukan.'], 404);
}

// 10. Hapus Anggota (Admin Pusat)
if ($action === 'delete_member' && $method === 'POST') {
    if ($user['role'] !== 'admin_pusat') {
        json_response(['error' => 'Hanya Admin Pusat yang dapat menghapus anggota.'], 403);
    }
    $id = trim($body['id'] ?? '');
    $targetName = $id;
    $kept = [];
    foreach ($db['members'] as $m) {
        if ($m['id'] === $id) {
            $targetName = $m['fullName'];
            continue;
        }
        if (($m['fatherId'] ?? null) === $id) $m['fatherId'] = null;
        if (($m['motherId'] ?? null) === $id) $m['motherId'] = null;
        if (($m['spouseId'] ?? null) === $id) $m['spouseId'] = null;
        $kept[] = $m;
    }
    $db['members'] = $kept;
    db_log($db, $user['name'], 'Menghapus profil anggota', $targetName);
    db_save($db);
    json_response(['deleted' => $id]);
}

// 11. Tambah Wilayah (Admin Pusat)
if ($action === 'add_region' && $method === 'POST') {
    if ($user['role'] !== 'admin_pusat') {
        json_response(['error' => 'Hanya Admin Pusat yang dapat menambah wilayah.'], 403);
    }
    $name = trim($body['name'] ?? '');
    $province = trim($body['province'] ?? '');
    if ($name === '' || $province === '') {
        json_response(['error' => 'Nama wilayah dan provinsi wajib diisi.'], 400);
    }
    $reg = [
        'id' => 'reg-' . time(),
        'name' => $name,
        'province' => $province,
        'coordinatorMemberId' => null,
        'coordinatorName' => trim($body['coordinatorName'] ?? 'Belum Ditentukan'),
        'description' => trim($body['description'] ?? ''),
        'meetingSchedule' => trim($body['meetingSchedule'] ?? 'Menunggu jadwal'),
        'phone' => trim($body['phone'] ?? ''),
    ];
    $db['regions'][] = $reg;
    db_log($db, $user['name'], 'Menambahkan wilayah baru', $name);
    db_save($db);
    json_response($reg, 201);
}

// 12. Unggah Galeri (multipart upload ke folder uploads/)
if ($action === 'upload_gallery' && $method === 'POST') {
    $isMultipart = !empty($_POST);
    $title = trim($isMultipart ? ($_POST['title'] ?? '') : ($body['title'] ?? ''));
    $category = trim($isMultipart ? ($_POST['category'] ?? 'Foto Keluarga') : ($body['category'] ?? 'Foto Keluarga'));
    $year = (int)($isMultipart ? ($_POST['year'] ?? date('Y')) : ($body['year'] ?? date('Y')));
    $regionId = trim($isMultipart ? ($_POST['regionId'] ?? 'reg-jkt') : ($body['regionId'] ?? 'reg-jkt'));
    $description = trim($isMultipart ? ($_POST['description'] ?? '') : ($body['description'] ?? ''));
    $fileType = $category === 'Dokumen Arsip' ? 'document' : 'image';
    $imageUrl = null;

    if ($title === '') {
        json_response(['error' => 'Judul dokumentasi wajib diisi.'], 400);
    }

    if (!empty($_FILES['photo']) && $_FILES['photo']['error'] === UPLOAD_ERR_OK) {
        $f = $_FILES['photo'];
        if ($f['size'] > 5 * 1024 * 1024) {
            json_response(['error' => 'Ukuran foto maksimal 5 MB.'], 400);
        }
        $ext = strtolower(pathinfo($f['name'], PATHINFO_EXTENSION));
        if (!in_array($ext, ['jpg', 'jpeg', 'png', 'webp', 'gif'], true)) {
            json_response(['error' => 'Format foto harus JPG, PNG, WebP, atau GIF.'], 400);
        }
        $cfg = silsilah_config();
        $upDir = $cfg['upload_dir'];
        if (!is_dir($upDir)) {
            @mkdir($upDir, 0755, true);
        }
        $safeName = 'gal-' . time() . '-' . bin2hex(random_bytes(4)) . '.' . $ext;
        if (move_uploaded_file($f['tmp_name'], $upDir . '/' . $safeName)) {
            $imageUrl = 'uploads/' . $safeName;
        } else {
            json_response(['error' => 'Gagal menyimpan file. Pastikan folder uploads/ memiliki izin tulis 755.'], 500);
        }
    }

    $item = [
        'id' => 'gal-' . time(),
        'title' => $title,
        'category' => $category,
        'year' => $year ?: (int)date('Y'),
        'regionId' => $regionId,
        'uploadedBy' => $user['name'],
        'description' => $description,
        'imageUrl' => $imageUrl,
        'fileType' => $fileType,
        'createdAt' => date('c'),
    ];
    array_unshift($db['gallery'], $item);
    db_log($db, $user['name'], 'Menambahkan arsip galeri', $title);
    db_save($db);
    json_response($item, 201);
}

// 13. Hapus Galeri
if ($action === 'delete_gallery' && $method === 'POST') {
    if (!in_array($user['role'], ['admin_pusat', 'koordinator_wilayah'], true)) {
        json_response(['error' => 'Hanya Admin atau Koordinator Wilayah yang dapat menghapus arsip.'], 403);
    }
    $id = trim($body['id'] ?? '');
    $db['gallery'] = array_values(array_filter($db['gallery'], fn($g) => $g['id'] !== $id));
    db_save($db);
    json_response(['deleted' => $id]);
}

// 14. Tambah Acara
if ($action === 'add_event' && $method === 'POST') {
    $title = trim($body['title'] ?? '');
    $date = trim($body['date'] ?? '');
    $location = trim($body['location'] ?? '');
    if ($title === '' || $date === '' || $location === '') {
        json_response(['error' => 'Judul acara, tanggal, dan lokasi wajib diisi.'], 400);
    }
    $evt = [
        'id' => 'evt-' . time(),
        'title' => $title,
        'category' => trim($body['category'] ?? 'Reuni Akbar'),
        'date' => $date,
        'time' => trim($body['time'] ?? '09:00 – Selesai'),
        'location' => $location,
        'regionId' => trim($body['regionId'] ?? 'reg-jkt'),
        'organizer' => $user['name'],
        'description' => trim($body['description'] ?? ''),
        'rsvpCount' => 1,
        'maxCapacity' => !empty($body['maxCapacity']) ? (int)$body['maxCapacity'] : null,
    ];
    array_unshift($db['events'], $evt);
    db_log($db, $user['name'], 'Membuat agenda baru', $title);
    db_save($db);
    json_response($evt, 201);
}

// 15. Tambah Akun (Admin Pusat)
if ($action === 'add_user' && $method === 'POST') {
    if ($user['role'] !== 'admin_pusat') {
        json_response(['error' => 'Hanya Admin Pusat yang dapat menambah akun.'], 403);
    }
    $name = trim($body['name'] ?? '');
    $email = strtolower(trim($body['email'] ?? ''));
    $pass = (string)($body['password'] ?? '');
    $role = in_array($body['role'] ?? '', ['admin_pusat', 'koordinator_wilayah', 'anggota'], true) ? $body['role'] : 'anggota';
    if ($name === '' || $email === '' || strlen($pass) < 6) {
        json_response(['error' => 'Nama, email, dan kata sandi (min. 6 karakter) wajib diisi.'], 400);
    }
    foreach ($db['users'] as $u) {
        if (strtolower($u['email']) === $email) {
            json_response(['error' => 'Email sudah terdaftar.'], 409);
        }
    }
    $newUser = [
        'id' => 'usr-' . time(),
        'name' => $name,
        'email' => $email,
        'role' => $role,
        'regionId' => !empty($body['regionId']) ? trim($body['regionId']) : null,
        'isActive' => true,
        'passwordHash' => password_hash($pass, PASSWORD_DEFAULT),
        'createdAt' => date('c'),
    ];
    $db['users'][] = $newUser;
    db_log($db, $user['name'], 'Membuat akun baru', "$name ($role)");
    db_save($db);
    json_response(strip_user($newUser), 201);
}

// 16. Reset Kata Sandi oleh Admin
if ($action === 'reset_user_password' && $method === 'POST') {
    if ($user['role'] !== 'admin_pusat') {
        json_response(['error' => 'Hanya Admin Pusat yang dapat mereset kata sandi.'], 403);
    }
    $id = trim($body['id'] ?? '');
    $tempPass = trim($body['newPassword'] ?? '') ?: 'Keluarga2027!';
    foreach ($db['users'] as &$u) {
        if ($u['id'] === $id) {
            $u['passwordHash'] = password_hash($tempPass, PASSWORD_DEFAULT);
            db_log($db, $user['name'], 'Mereset kata sandi akun', $u['name']);
            db_save($db);
            json_response(['temporaryPassword' => $tempPass]);
        }
    }
    json_response(['error' => 'Akun tidak ditemukan.'], 404);
}

// 17. Ubah Peran Akun
if ($action === 'update_user_role' && $method === 'POST') {
    if ($user['role'] !== 'admin_pusat') {
        json_response(['error' => 'Hanya Admin Pusat yang dapat mengubah peran akun.'], 403);
    }
    $id = trim($body['id'] ?? '');
    $role = trim($body['role'] ?? '');
    if (!in_array($role, ['admin_pusat', 'koordinator_wilayah', 'anggota'], true)) {
        json_response(['error' => 'Peran tidak valid.'], 400);
    }
    foreach ($db['users'] as &$u) {
        if ($u['id'] === $id) {
            $u['role'] = $role;
            db_log($db, $user['name'], 'Memperbarui hak akses akun', $u['name']);
            db_save($db);
            json_response(strip_user($u));
        }
    }
    json_response(['error' => 'Akun tidak ditemukan.'], 404);
}

// 18. Pengaturan Identitas Keluarga
if ($action === 'save_settings' && $method === 'POST') {
    if ($user['role'] !== 'admin_pusat') {
        json_response(['error' => 'Hanya Admin Pusat yang dapat mengubah identitas keluarga.'], 403);
    }
    $name = trim($body['familyName'] ?? '');
    $motto = trim($body['familyMotto'] ?? '');
    if ($name !== '') $db['familyName'] = mb_substr($name, 0, 120);
    $db['familyMotto'] = mb_substr($motto, 0, 240);
    db_save($db);
    json_response(['familyName' => $db['familyName'], 'familyMotto' => $db['familyMotto']]);
}

json_response(['error' => 'Aksi API tidak dikenali.'], 404);
