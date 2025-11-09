<?php
/**
 * Get all blogs with metadata (author, counts)
 * Method: GET
 */

require_once __DIR__ . '/../config/config.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

try {
	$pdo = getDBConnection();

	// Provide a short excerpt and a formatted created date for frontend convenience
	$sql = "SELECT p.id, p.title, p.content, p.cover_image,
			 LEFT(p.content, 300) AS excerpt,
			 DATE_FORMAT(p.created_at, '%Y-%m-%d %H:%i:%s') AS created_at,
			 p.updated_at,
			 u.id AS user_id, u.username AS author,
			 COALESCE(s.views,0) AS views, COALESCE(s.likes,0) AS likes,
			 (SELECT COUNT(*) FROM comments c WHERE c.blog_id = p.id) AS comments_count
		 FROM blogPost p
		 JOIN users u ON p.user_id = u.id
		 LEFT JOIN blog_stats s ON s.blog_id = p.id
		 ORDER BY p.created_at DESC";

	$stmt = executeQuery($pdo, $sql);
	$rows = $stmt->fetchAll();

	// Return data
	sendResponse(true, $rows, 'Blogs retrieved', 200);

} catch (Exception $e) {
	error_log('get_blogs error: ' . $e->getMessage());
	sendResponse(false, null, 'Failed to load blogs', 500);
}

?>
