<?php
/**
 * Increment view count for a blog post
 * Method: POST
 * Body: { blog_id: int }
 */

require_once __DIR__ . '/../config/config.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') exit;

try {
    $input = json_decode(file_get_contents('php://input'), true);
    if (!$input || empty($input['blog_id'])) sendResponse(false, null, 'blog_id required', 400);
    $blogId = (int) $input['blog_id'];

    $pdo = getDBConnection();

    // Use INSERT ... ON DUPLICATE KEY to create or increment atomically
    $sql = "INSERT INTO blog_stats (blog_id, views, likes) VALUES (?, 1, 0)
            ON DUPLICATE KEY UPDATE views = views + 1";
    executeQuery($pdo, $sql, [$blogId]);

    // Return new count
    $s = executeQuery($pdo, "SELECT views FROM blog_stats WHERE blog_id = ?", [$blogId]);
    $row = $s->fetch();
    $views = $row ? (int) $row['views'] : 0;
    sendResponse(true, ['views' => $views], 'View incremented', 200);

} catch (Exception $e) {
    error_log('increment_view error: ' . $e->getMessage());
    sendResponse(false, null, 'Failed to increment view', 500);
}

?>
