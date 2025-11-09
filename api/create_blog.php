<?php
/**
 * Create new blog post
 * Method: POST
 */

require_once __DIR__ . '/../config/config.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') exit;

try {
	requireAuth();

	// Support both JSON (for simple clients) and multipart/form-data (for image uploads).
	$title = null;
	$content = null;
	$coverPath = null;

	// If request has files (multipart/form-data)
	if (!empty($_FILES) || !empty($_POST)) {
		$title = isset($_POST['title']) ? sanitizeInput($_POST['title']) : null;
		$content = isset($_POST['content']) ? $_POST['content'] : null;

		// Handle uploaded cover image if provided
		if (!empty($_FILES['coverImage']) && $_FILES['coverImage']['error'] === UPLOAD_ERR_OK) {
			$file = $_FILES['coverImage'];
			$allowed = ['image/jpeg','image/png','image/gif','image/webp'];
			if (!in_array($file['type'], $allowed)) {
				sendResponse(false, null, 'Unsupported image type', 400);
			}

			// Limit file size to 5MB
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

			// Use web-relative path
			$coverPath = 'uploads/' . $filename;
		}

	} else {
		// Fallback: JSON payload
		$input = json_decode(file_get_contents('php://input'), true);
		if ($input) {
			$title = isset($input['title']) ? sanitizeInput($input['title']) : null;
			$content = isset($input['content']) ? $input['content'] : null;
		}
	}

	if (empty($title) || empty($content)) {
		sendResponse(false, null, 'Title and content are required', 400);
	}

	$pdo = getDBConnection();

	$userId = getCurrentUserId();

	if ($coverPath) {
		$sql = "INSERT INTO blogPost (user_id, title, content, cover_image) VALUES (?, ?, ?, ?)";
		executeQuery($pdo, $sql, [$userId, $title, $content, $coverPath]);
	} else {
		$sql = "INSERT INTO blogPost (user_id, title, content) VALUES (?, ?, ?)";
		executeQuery($pdo, $sql, [$userId, $title, $content]);
	}
	$blogId = $pdo->lastInsertId();

	// initialize stats row
	executeQuery($pdo, "INSERT INTO blog_stats (blog_id, views, likes) VALUES (?, 0, 0)", [$blogId]);

	// Fetch the newly created blog row to return to the client
	$stmt = executeQuery($pdo, "SELECT id, user_id, title, content, cover_image, created_at, updated_at FROM blogPost WHERE id = ?", [$blogId]);
	$blogRow = $stmt->fetch();

	// Return id and blog row
	sendResponse(true, ['id' => $blogId, 'blog' => $blogRow], 'Blog created', 201);

} catch (Exception $e) {
	error_log('create_blog error: ' . $e->getMessage());
	sendResponse(false, null, 'Failed to create blog', 500);
}

?>
