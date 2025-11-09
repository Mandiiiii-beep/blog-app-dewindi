<?php
/**
 * User Registration API Endpoint
 * Handles new user registration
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
header('Access-Control-Allow-Headers: Content-Type');

// Handle preflight request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Only allow POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendResponse(false, null, 'Only POST method is allowed', 405);
}

try {
    // Get JSON input
    $input = json_decode(file_get_contents('php://input'), true);
    
    // Validate input
    if (!isset($input['username']) || !isset($input['email']) || !isset($input['password'])) {
        sendResponse(false, null, 'Username, email, and password are required', 400);
    }
    
    // Sanitize inputs
    $username = sanitizeInput($input['username']);
    $email = sanitizeInput($input['email']);
    $password = $input['password']; // Don't sanitize password
    
    // Validate username
    if (empty($username) || strlen($username) < 3) {
        sendResponse(false, null, 'Username must be at least 3 characters long', 400);
    }
    
    if (!preg_match('/^[a-zA-Z0-9_]+$/', $username)) {
        sendResponse(false, null, 'Username can only contain letters, numbers, and underscores', 400);
    }
    
    // Validate email
    if (!validateEmail($email)) {
        sendResponse(false, null, 'Invalid email address', 400);
    }
    
    // Validate password
    list($valid, $passwordError) = validatePassword($password);
    if (!$valid) {
        sendResponse(false, null, $passwordError, 400);
    }
    
    // Get database connection
    $pdo = getDBConnection();
    
    // Check if username already exists
    $stmt = executeQuery($pdo, "SELECT id FROM users WHERE username = ?", [$username]);
    if ($stmt->rowCount() > 0) {
        sendResponse(false, null, 'Username already exists. Please choose another.', 409);
    }
    
    // Check if email already exists
    $stmt = executeQuery($pdo, "SELECT id FROM users WHERE email = ?", [$email]);
    if ($stmt->rowCount() > 0) {
        sendResponse(false, null, 'Email already registered. Please use another email or login.', 409);
    }
    
    // Hash password
    $hashedPassword = hashPassword($password);
    
    // Insert new user
    $sql = "INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, 'user')";
    executeQuery($pdo, $sql, [$username, $email, $hashedPassword]);
    
    // Get the inserted user ID
    $userId = $pdo->lastInsertId();
    
    // Create session (role defaults to 'user')
    $_SESSION['user_id'] = $userId;
    $_SESSION['username'] = $username;
    $_SESSION['email'] = $email;
    $_SESSION['role'] = 'user';
    
    // Success response
    // Check if avatar column exists so we can return a consistent payload
    $avatarVal = null;
    try {
        $colCheck = executeQuery($pdo, "SELECT COUNT(*) AS cnt FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'users' AND COLUMN_NAME = 'avatar'", [DB_NAME]);
        $colRow = $colCheck->fetch();
        if ($colRow && $colRow['cnt'] > 0) {
            $avatarVal = null; // user has no avatar yet
        }
    } catch (Exception $e) {
        // ignore
    }

    $resp = [
        'user_id' => $userId,
        'username' => $username,
        'email' => $email,
        'role' => 'user'
    ];
    if ($avatarVal === null) $resp['avatar'] = null;

    sendResponse(true, $resp, 'Registration successful! Welcome to Blog Unlimited.', 201);
    
} catch (Exception $e) {
    // Log error
    error_log("Registration Error: " . $e->getMessage());
    
    // Send error response
    sendResponse(false, null, 'Registration failed. Please try again later.', 500);
}
?>