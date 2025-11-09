<?php
/**
 * User Login API Endpoint
 * Handles user authentication
 * 
 * @package BlogApp
 * @method POST
 */

// Include configuration
require_once __DIR__ . '/../config/config.php';

// Set headers
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');

// Only allow POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendResponse(false, null, 'Only POST method is allowed', 405);
}

try {
    // Get JSON input
    $input = json_decode(file_get_contents('php://input'), true);
    
    // Validate input
    if (!isset($input['username']) || !isset($input['password'])) {
        sendResponse(false, null, 'Username and password are required', 400);
    }
    
    // Sanitize inputs
    $username = sanitizeInput($input['username']);
    $password = $input['password'];
    
    // Validate inputs
    if (empty($username) || empty($password)) {
        sendResponse(false, null, 'Username and password cannot be empty', 400);
    }
    
    // Get database connection
    $pdo = getDBConnection();

    // Check if the users table has an 'avatar' column (safe for older DBs)
    $colExists = false;
    try {
        $colCheck = executeQuery($pdo, "SELECT COUNT(*) AS cnt FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'users' AND COLUMN_NAME = 'avatar'", [DB_NAME]);
        $colRow = $colCheck->fetch();
        if ($colRow && $colRow['cnt'] > 0) $colExists = true;
    } catch (Exception $e) {
        // ignore and treat as not existing
        $colExists = false;
    }

    // Query user by username or email (include role and avatar if available)
    if ($colExists) {
        $sql = "SELECT id, username, email, password, role, avatar FROM users WHERE username = ? OR email = ?";
    } else {
        $sql = "SELECT id, username, email, password, role FROM users WHERE username = ? OR email = ?";
    }
    $stmt = executeQuery($pdo, $sql, [$username, $username]);
    
    // Check if user exists
    if ($stmt->rowCount() === 0) {
        sendResponse(false, null, 'Invalid username or password', 401);
    }
    
    // Get user data
    $user = $stmt->fetch();
    
    // Verify password
    if (!verifyPassword($password, $user['password'])) {
        sendResponse(false, null, 'Invalid username or password', 401);
    }
    
    // Create session (include role)
    $_SESSION['user_id'] = $user['id'];
    $_SESSION['username'] = $user['username'];
    $_SESSION['email'] = $user['email'];
    $_SESSION['role'] = $user['role'];
    if ($colExists && isset($user['avatar'])) {
        $_SESSION['avatar'] = $user['avatar'];
    }
    
    // Success response
    $resp = [
        'user_id' => $user['id'],
        'username' => $user['username'],
        'email' => $user['email'],
        'role' => $user['role']
    ];
    if ($colExists && isset($user['avatar'])) $resp['avatar'] = $user['avatar'];

    sendResponse(true, $resp, 'Login successful! Welcome back, ' . $user['username'] . '!', 200);
    
} catch (Exception $e) {
    // Log error
    error_log("Login Error: " . $e->getMessage());
    
    // Send error response
    sendResponse(false, null, 'Login failed. Please try again later.', 500);
}
?>