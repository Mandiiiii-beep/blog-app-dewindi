<?php
/**
 * Get single blog post with author, stats and recent comments
 * Method: GET
 * Params: id (required)
 */

require_once __DIR__ . '/../config/config.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

if (!isset($_GET['id'])) {
	sendResponse(false, null, 'Missing blog id', 400);
}

$id = (int) $_GET['id'];

try {
	$pdo = getDBConnection();

    $sql = "SELECT p.id, p.title, p.content, p.cover_image,
		     DATE_FORMAT(p.created_at, '%Y-%m-%d %H:%i:%s') AS created_at_formatted,
		     p.updated_at,
		     u.id AS user_id, u.username AS author,
		     COALESCE(s.views,0) AS views, COALESCE(s.likes,0) AS likes
	     FROM blogPost p
	     JOIN users u ON p.user_id = u.id
	     LEFT JOIN blog_stats s ON s.blog_id = p.id
	     WHERE p.id = ?
	     LIMIT 1";

	$stmt = executeQuery($pdo, $sql, [$id]);
	if ($stmt->rowCount() === 0) {
		sendResponse(false, null, 'Blog not found', 404);
	}

	$blog = $stmt->fetch();

	// Fetch comments (latest first)
	$cstmt = executeQuery($pdo, "SELECT id, blog_id, user_id, author_name, text, created_at FROM comments WHERE blog_id = ? ORDER BY created_at DESC LIMIT 200", [$id]);
	$comments = $cstmt->fetchAll();

	$blog['comments'] = $comments;

	sendResponse(true, $blog, 'Blog retrieved', 200);

} catch (Exception $e) {
	error_log('get_blog error: ' . $e->getMessage());
	sendResponse(false, null, 'Failed to load blog', 500);
}

?>

