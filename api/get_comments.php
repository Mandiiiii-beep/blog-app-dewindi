<?php
/**
 * Get comments for a blog
 * Method: GET
 * Params: blog_id (required)
 */

require_once __DIR__ . '/../config/config.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

if (!isset($_GET['blog_id'])) {
    sendResponse(false, null, 'Missing blog_id', 400);
}

$blogId = (int) $_GET['blog_id'];

try {
    $pdo = getDBConnection();
    $stmt = executeQuery($pdo, "SELECT id, blog_id, user_id, author_name, text, created_at FROM comments WHERE blog_id = ? ORDER BY created_at DESC", [$blogId]);
    $comments = $stmt->fetchAll();
    sendResponse(true, $comments, 'Comments retrieved', 200);
} catch (Exception $e) {
    error_log('get_comments error: ' . $e->getMessage());
    sendResponse(false, null, 'Failed to get comments', 500);
}

?>
