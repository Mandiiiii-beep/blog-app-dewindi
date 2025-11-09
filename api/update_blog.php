<?php
/**
 * Update an existing blog post (only owner)
 * Method: PUT / PATCH
 */

require_once __DIR__ . '/../config/config.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, PUT, PATCH');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') exit;

try {
	requireAuth();

	// Support JSON or multipart/form-data (for updating cover image)
	$id = null;
	$title = null;
	$content = null;
	$coverPath = null;

	if (!empty($_POST) || !empty($_FILES)) {
		$id = isset($_POST['id']) ? (int) $_POST['id'] : null;
		$title = isset($_POST['title']) ? sanitizeInput($_POST['title']) : null;
		$content = isset($_POST['content']) ? $_POST['content'] : null;

		// Handle uploaded cover image if provided
		if (!empty($_FILES['coverImage']) && $_FILES['coverImage']['error'] === UPLOAD_ERR_OK) {
			$file = $_FILES['coverImage'];
			$allowed = ['image/jpeg','image/png','image/gif','image/webp'];
			if (!in_array($file['type'], $allowed)) {
				sendResponse(false, null, 'Unsupported image type', 400);
			}
			if ($file['size'] > 5 * 1024 * 1024) {
				sendResponse(false, null, 'Image too large (max 5MB)', 400);
			}
			$uploadsDir = __DIR__ . '/../uploads';
			if (!is_dir($uploadsDir)) mkdir($uploadsDir, 0755, true);
			$ext = pathinfo($file['name'], PATHINFO_EXTENSION);
			$filename = uniqid('cover_', true) . '.' . $ext;
			$dest = $uploadsDir . '/' . $filename;
			if (!move_uploaded_file($file['tmp_name'], $dest)) {
				sendResponse(false, null, 'Failed to save uploaded image', 500);
			}
			$coverPath = 'uploads/' . $filename;
		}
	} else {
		$input = json_decode(file_get_contents('php://input'), true);
		if (!$input || empty($input['id'])) {
			sendResponse(false, null, 'Missing parameters', 400);
		}
		$id = (int) $input['id'];
		$title = isset($input['title']) ? sanitizeInput($input['title']) : null;
		$content = isset($input['content']) ? $input['content'] : null;
	}

	$pdo = getDBConnection();

	// verify ownership
	$stmt = executeQuery($pdo, "SELECT user_id FROM blogPost WHERE id = ?", [$id]);
	if ($stmt->rowCount() === 0) sendResponse(false, null, 'Blog not found', 404);
	$row = $stmt->fetch();
	if ($row['user_id'] != getCurrentUserId()) sendResponse(false, null, 'Forbidden', 403);

	$updates = [];
	$params = [];
	if ($title !== null) { $updates[] = 'title = ?'; $params[] = $title; }
	if ($content !== null) { $updates[] = 'content = ?'; $params[] = $content; }
	if ($coverPath !== null) { $updates[] = 'cover_image = ?'; $params[] = $coverPath; }
	if (count($updates) === 0) {
		sendResponse(false, null, 'Nothing to update', 400);
	}
	$params[] = $id;

	$sql = "UPDATE blogPost SET " . implode(', ', $updates) . " WHERE id = ?";
	executeQuery($pdo, $sql, $params);

	sendResponse(true, null, 'Blog updated', 200);

} catch (Exception $e) {
	error_log('update_blog error: ' . $e->getMessage());
	sendResponse(false, null, 'Failed to update blog', 500);
}

?>
