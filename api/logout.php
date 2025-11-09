<?php
/**
 * Logout endpoint
 * Method: POST
 */

require_once __DIR__ . '/../config/config.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') exit;

try {
    // Clear session
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $params = session_get_cookie_params();
        setcookie(session_name(), '', time() - 42000,
            $params['path'], $params['domain'],
            $params['secure'], $params['httponly']
        );
    }
    session_destroy();

    sendResponse(true, null, 'Logged out', 200);
} catch (Exception $e) {
    error_log('logout error: ' . $e->getMessage());
    sendResponse(false, null, 'Logout failed', 500);
}

?>
