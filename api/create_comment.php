<?php
/**
 * Create comment for a blog post
 * Method: POST
 * Body: { blog_id: int, text: string, author_name?: string }
 */

require_once __DIR__ . '/../config/config.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') exit;

try {
    // Only authenticated users may create comments
    requireAuth();

    $input = json_decode(file_get_contents('php://input'), true);
    if (!$input || empty($input['blog_id']) || empty($input['text'])) {
        sendResponse(false, null, 'blog_id and text are required', 400);
    }

    $blogId = (int) $input['blog_id'];
    $text = trim($input['text']);
    if ($text === '') sendResponse(false, null, 'Comment cannot be empty', 400);

    $pdo = getDBConnection();

    $userId = getCurrentUserId();
    $authorName = getCurrentUsername();

    // Insert comment
    $sql = "INSERT INTO comments (blog_id, user_id, author_name, text) VALUES (?, ?, ?, ?)";
    executeQuery($pdo, $sql, [$blogId, $userId ?: null, $authorName, $text]);
    $commentId = $pdo->lastInsertId();

    // Return created comment
    $cstmt = executeQuery($pdo, "SELECT id, blog_id, user_id, author_name, text, created_at FROM comments WHERE id = ?", [$commentId]);
    $comment = $cstmt->fetch();

    sendResponse(true, $comment, 'Comment added', 201);

} catch (Exception $e) {
    error_log('create_comment error: ' . $e->getMessage());
    sendResponse(false, null, 'Failed to add comment', 500);
}

?>
