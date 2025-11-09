<?php
/**
 * Delete a blog post (owner only)
 * Method: DELETE (or POST)
 */

require_once __DIR__ . '/../config/config.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, DELETE');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') exit;

try {
	requireAuth();

	// Allow id via GET or JSON body
	$id = null;
	if (isset($_GET['id'])) $id = (int) $_GET['id'];
	else {
		$input = json_decode(file_get_contents('php://input'), true);
		if ($input && isset($input['id'])) $id = (int) $input['id'];
	}

	if (!$id) sendResponse(false, null, 'Missing blog id', 400);

	$pdo = getDBConnection();

	// verify ownership
	$stmt = executeQuery($pdo, "SELECT user_id FROM blogPost WHERE id = ?", [$id]);
	if ($stmt->rowCount() === 0) sendResponse(false, null, 'Blog not found', 404);
	$row = $stmt->fetch();
	if ($row['user_id'] != getCurrentUserId()) sendResponse(false, null, 'Forbidden', 403);

	// Delete the blog (comments and stats are cascaded)
	executeQuery($pdo, "DELETE FROM blogPost WHERE id = ?", [$id]);

	sendResponse(true, null, 'Blog deleted', 200);

} catch (Exception $e) {
	error_log('delete_blog error: ' . $e->getMessage());
	sendResponse(false, null, 'Failed to delete blog', 500);
}

?>
