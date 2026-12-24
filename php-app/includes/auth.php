<?php
/**
 * Autentikasi Session PHP & Otorisasi RBAC
 */

require_once __DIR__ . '/db.php';

function silsilah_start_session(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }
    $cfg = silsilah_config();
    date_default_timezone_set($cfg['timezone'] ?? 'Asia/Jakarta');
    session_name($cfg['session_name'] ?? 'silsilah_session');
    session_set_cookie_params([
        'lifetime' => 86400 * 7,
        'path'     => '/',
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_start();
}

function strip_user(array $user): array
{
    unset($user['passwordHash']);
    return $user;
}

function current_user(array $db): ?array
{
    $uid = $_SESSION['user_id'] ?? null;
    if (!$uid) return null;
    foreach (($db['users'] ?? []) as $u) {
        if ($u['id'] === $uid && !empty($u['isActive'])) {
            return strip_user($u);
        }
    }
    return null;
}

function json_response($data, int $status = 200): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function read_json_body(): array
{
    $raw = file_get_contents('php://input');
    if (!$raw) return [];
    $data = json_decode($raw, true);
    return is_array($data) ? $data : [];
}
