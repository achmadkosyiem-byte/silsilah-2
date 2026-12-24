<?php
/**
 * Layer Penyimpanan Data (JSON Default atau MySQL PDO aaPanel)
 */

require_once __DIR__ . '/seed.php';

function silsilah_config(): array
{
    static $cfg = null;
    if ($cfg === null) {
        $cfg = require dirname(__DIR__) . '/config.php';
    }
    return $cfg;
}

function silsilah_pdo(): ?PDO
{
    $cfg = silsilah_config();
    if (($cfg['storage'] ?? 'json') !== 'mysql') {
        return null;
    }
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }
    $m = $cfg['mysql'];
    $dsn = sprintf('mysql:host=%s;port=%d;dbname=%s;charset=%s', $m['host'], $m['port'], $m['dbname'], $m['charset']);
    $pdo = new PDO($dsn, $m['user'], $m['pass'], [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);
    // Pastikan tabel penyimpanan JSON terstruktur ada di MySQL
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS silsilah_store (
            store_key VARCHAR(64) PRIMARY KEY,
            payload LONGTEXT NOT NULL,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    ");
    return $pdo;
}

function db_load(): array
{
    $cfg = silsilah_config();

    if (($cfg['storage'] ?? 'json') === 'mysql') {
        $pdo = silsilah_pdo();
        $stmt = $pdo->prepare('SELECT payload FROM silsilah_store WHERE store_key = ?');
        $stmt->execute(['main']);
        $row = $stmt->fetch();
        if ($row && !empty($row['payload'])) {
            $decoded = json_decode($row['payload'], true);
            if (is_array($decoded)) {
                return $decoded;
            }
        }
        $seed = silsilah_seed_data();
        db_save($seed);
        return $seed;
    }

    $file = $cfg['json_file'];
    $dir = dirname($file);
    if (!is_dir($dir)) {
        @mkdir($dir, 0755, true);
    }
    if (!file_exists($file)) {
        $seed = silsilah_seed_data();
        db_save($seed);
        return $seed;
    }
    $raw = @file_get_contents($file);
    $decoded = $raw ? json_decode($raw, true) : null;
    if (!is_array($decoded)) {
        $seed = silsilah_seed_data();
        db_save($seed);
        return $seed;
    }
    return $decoded;
}

function db_save(array $state): bool
{
    $cfg = silsilah_config();
    $json = json_encode($state, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

    if (($cfg['storage'] ?? 'json') === 'mysql') {
        $pdo = silsilah_pdo();
        $stmt = $pdo->prepare('REPLACE INTO silsilah_store (store_key, payload) VALUES (?, ?)');
        return $stmt->execute(['main', $json]);
    }

    $file = $cfg['json_file'];
    $dir = dirname($file);
    if (!is_dir($dir)) {
        @mkdir($dir, 0755, true);
    }
    return file_put_contents($file, $json, LOCK_EX) !== false;
}

function db_log(array &$state, string $actor, string $action, string $target): void
{
    if (!isset($state['activityLogs']) || !is_array($state['activityLogs'])) {
        $state['activityLogs'] = [];
    }
    array_unshift($state['activityLogs'], [
        'id' => 'log-' . time() . '-' . random_int(100, 999),
        'actor' => $actor,
        'action' => $action,
        'target' => $target,
        'timestamp' => date('c'),
    ]);
    if (count($state['activityLogs']) > 50) {
        $state['activityLogs'] = array_slice($state['activityLogs'], 0, 50);
    }
}

function sql_val($val): string
{
    if ($val === null) return 'NULL';
    if (is_bool($val)) return $val ? '1' : '0';
    if (is_int($val) || is_float($val)) return (string)$val;
    $escaped = str_replace(["\\", "'", "\r", "\n"], ["\\\\", "\\'", "\\r", "\\n"], (string)$val);
    return "'" . $escaped . "'";
}

function silsilah_export_sql(array $db): string
{
    $out = [];
    $out[] = '-- =================================================================';
    $out[] = '-- Export MySQL Silsilah Keluarga (Siap Impor phpMyAdmin aaPanel)';
    $out[] = '-- Keluarga: ' . ($db['familyName'] ?? 'Silsilah Keluarga');
    $out[] = '-- Waktu Ekspor: ' . date('Y-m-d H:i:s');
    $out[] = '-- =================================================================';
    $out[] = 'SET NAMES utf8mb4;';
    $out[] = 'SET FOREIGN_KEY_CHECKS = 0;';
    $out[] = '';
    $out[] = "CREATE TABLE IF NOT EXISTS regions (id VARCHAR(50) PRIMARY KEY, name VARCHAR(150) NOT NULL, province VARCHAR(100) NOT NULL, coordinator_member_id VARCHAR(50) NULL, coordinator_name VARCHAR(150) NOT NULL, description TEXT NULL, meeting_schedule VARCHAR(200) NULL, phone VARCHAR(50) NULL) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;";
    $out[] = "CREATE TABLE IF NOT EXISTS members (id VARCHAR(50) PRIMARY KEY, full_name VARCHAR(150) NOT NULL, nickname VARCHAR(80) NOT NULL, gender ENUM('L','P') NOT NULL, birth_year INT NOT NULL, birth_place VARCHAR(120) NULL, is_alive TINYINT(1) DEFAULT 1, death_year INT NULL, generation INT DEFAULT 1, lineage_side ENUM('sendiri','mertua','menantu') DEFAULT 'sendiri', father_id VARCHAR(50) NULL, mother_id VARCHAR(50) NULL, spouse_id VARCHAR(50) NULL, region_id VARCHAR(50) NOT NULL, occupation VARCHAR(150) NULL, phone VARCHAR(50) NULL, address TEXT NULL, bio TEXT NULL, verification_status ENUM('terverifikasi','menunggu','perlu_revisi') DEFAULT 'menunggu', verified_by VARCHAR(120) NULL) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;";
    $out[] = "CREATE TABLE IF NOT EXISTS family_events (id VARCHAR(50) PRIMARY KEY, title VARCHAR(200) NOT NULL, category VARCHAR(80) NOT NULL, event_date DATE NOT NULL, event_time VARCHAR(80) NOT NULL, location VARCHAR(255) NOT NULL, region_id VARCHAR(50) NOT NULL, organizer VARCHAR(150) NOT NULL, description TEXT NULL, rsvp_count INT DEFAULT 0, max_capacity INT NULL) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;";
    $out[] = '';

    foreach (($db['regions'] ?? []) as $r) {
        $out[] = sprintf(
            'REPLACE INTO regions VALUES (%s,%s,%s,%s,%s,%s,%s,%s);',
            sql_val($r['id']), sql_val($r['name']), sql_val($r['province']),
            sql_val($r['coordinatorMemberId'] ?? null), sql_val($r['coordinatorName']),
            sql_val($r['description'] ?? ''), sql_val($r['meetingSchedule'] ?? ''), sql_val($r['phone'] ?? '')
        );
    }
    $out[] = '';
    foreach (($db['members'] ?? []) as $m) {
        $out[] = sprintf(
            'REPLACE INTO members VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s);',
            sql_val($m['id']), sql_val($m['fullName']), sql_val($m['nickname']),
            sql_val($m['gender']), sql_val((int)$m['birthYear']), sql_val($m['birthPlace'] ?? ''),
            sql_val(!empty($m['isAlive'])), sql_val($m['deathYear'] ?? null),
            sql_val((int)$m['generation']), sql_val($m['lineageSide'] ?? 'sendiri'),
            sql_val($m['fatherId'] ?? null), sql_val($m['motherId'] ?? null), sql_val($m['spouseId'] ?? null),
            sql_val($m['regionId']), sql_val($m['occupation'] ?? null), sql_val($m['phone'] ?? null),
            sql_val($m['address'] ?? null), sql_val($m['bio'] ?? null),
            sql_val($m['verificationStatus'] ?? 'menunggu'), sql_val($m['verifiedBy'] ?? null)
        );
    }
    $out[] = '';
    foreach (($db['events'] ?? []) as $e) {
        $out[] = sprintf(
            'REPLACE INTO family_events VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s);',
            sql_val($e['id']), sql_val($e['title']), sql_val($e['category']),
            sql_val($e['date']), sql_val($e['time']), sql_val($e['location']),
            sql_val($e['regionId']), sql_val($e['organizer']), sql_val($e['description'] ?? ''),
            sql_val((int)($e['rsvpCount'] ?? 0)), sql_val($e['maxCapacity'] ?? null)
        );
    }
    $out[] = '';
    $out[] = 'SET FOREIGN_KEY_CHECKS = 1;';
    return implode("\n", $out) . "\n";
}
