<?php
/**
 * Avatar upload endpoint
 * Expects multipart/form-data with file field named 'avatar'
 * Requires user to be logged in (session)
 */

require_once __DIR__ . '/../config/config.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendResponse(false, null, 'Only POST allowed', 405);
}

requireAuth();

try {
    if (!isset($_FILES['avatar']) || $_FILES['avatar']['error'] !== UPLOAD_ERR_OK) {
        sendResponse(false, null, 'No file uploaded or upload error', 400);
    }

    $file = $_FILES['avatar'];
    $allowed = ['image/jpeg','image/png','image/gif','image/webp'];
    if (!in_array($file['type'], $allowed)) {
        sendResponse(false, null, 'Unsupported file type', 400);
    }

    $ext = pathinfo($file['name'], PATHINFO_EXTENSION);
    $userId = getCurrentUserId();
    $uploadsDir = __DIR__ . '/../uploads/avatars';
    if (!is_dir($uploadsDir)) mkdir($uploadsDir, 0755, true);

    $filename = 'avatar_' . $userId . '_' . time() . '.' . $ext;
    $destPath = $uploadsDir . '/' . $filename;

    if (!move_uploaded_file($file['tmp_name'], $destPath)) {
        sendResponse(false, null, 'Failed to save uploaded file', 500);
    }

    // Save relative path to DB (so app can work on different hosts)
    $relativePath = 'uploads/avatars/' . $filename;

    $pdo = getDBConnection();
    executeQuery($pdo, "UPDATE users SET avatar = ? WHERE id = ?", [$relativePath, $userId]);

    // Update session as well
    $_SESSION['avatar'] = $relativePath;

    // Build absolute URL for convenience
    $avatarUrl = rtrim(APP_URL, '/') . '/' . $relativePath;

    sendResponse(true, ['avatar' => $avatarUrl], 'Avatar uploaded successfully', 200);

} catch (Exception $e) {
    error_log('Avatar upload error: ' . $e->getMessage());
    sendResponse(false, null, 'Upload failed. Try again later.', 500);
}

?>
