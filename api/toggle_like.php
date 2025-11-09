<?php
/**
 * Toggle like for a blog post by the current user
 * Method: POST
 * Body: { blog_id: int }
 */

require_once __DIR__ . '/../config/config.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') exit;

try {
    requireAuth();
    $input = json_decode(file_get_contents('php://input'), true);
    if (!$input || empty($input['blog_id'])) sendResponse(false, null, 'blog_id required', 400);
    $blogId = (int) $input['blog_id'];

    $pdo = getDBConnection();
    $userId = getCurrentUserId();

    // Check if like exists
    $stmt = executeQuery($pdo, "SELECT 1 FROM blog_likes WHERE blog_id = ? AND user_id = ?", [$blogId, $userId]);
    if ($stmt->rowCount() > 0) {
        // Remove like
        executeQuery($pdo, "DELETE FROM blog_likes WHERE blog_id = ? AND user_id = ?", [$blogId, $userId]);
        // decrement count (guard lower bound)
        executeQuery($pdo, "UPDATE blog_stats SET likes = GREATEST(0, likes - 1) WHERE blog_id = ?", [$blogId]);
        $action = 'unliked';
    } else {
        // Insert like
        executeQuery($pdo, "INSERT INTO blog_likes (blog_id, user_id) VALUES (?, ?)", [$blogId, $userId]);
        executeQuery($pdo, "INSERT INTO blog_stats (blog_id, views, likes) VALUES (?, 0, 1)
                        ON DUPLICATE KEY UPDATE likes = likes + 1", [$blogId]);
        $action = 'liked';
    }

    // return updated likes
    $s = executeQuery($pdo, "SELECT likes FROM blog_stats WHERE blog_id = ?", [$blogId]);
    $row = $s->fetch();
    $likes = $row ? (int) $row['likes'] : 0;
    sendResponse(true, ['likes' => $likes, 'action' => $action], 'Like toggled', 200);

} catch (Exception $e) {
    error_log('toggle_like error: ' . $e->getMessage());
    sendResponse(false, null, 'Failed to toggle like', 500);
}

?>
