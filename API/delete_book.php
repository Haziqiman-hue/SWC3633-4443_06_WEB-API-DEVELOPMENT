<?php
// Mula session DI ATAS SEKALI
session_start();

// 1. SET HEADER
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
// Benarkan method DELETE
header("Access-Control-Allow-Methods: DELETE, OPTIONS"); 
header("Access-Control-Allow-Headers: Content-Type");

// Henti 'script' jika 'method' ialah OPTIONS
if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    exit(0);
}

// 2. SAMBUNG KE DB
include "db.php"; 

$response = [];

// 3. SAHKAN PENGGUNA
if (!isset($_SESSION['user_id'])) {
    http_response_code(401); 
    echo json_encode(['error' => 'Sila log masuk dahulu']);
    exit();
}

// 4. Pastikan request method ialah DELETE
if ($_SERVER['REQUEST_METHOD'] !== 'DELETE') {
    http_response_code(405); // Method Not Allowed
    echo json_encode(['error' => 'Hanya method DELETE dibenarkan']);
    exit();
}

// 5. Ambil ID buku dari URL (cth: ...delete_book.php?id=123)
if (!isset($_GET['id'])) {
    http_response_code(400); // Bad Request
    echo json_encode(['error' => 'ID buku diperlukan']);
    exit();
}

$book_id = $_GET['id'];
$user_id = $_SESSION['user_id'];

// 6. Query DELETE
// PENTING: Kita periksa juga user_id untuk pastikan
// pengguna hanya boleh padam buku miliknya sendiri
$sql = "DELETE FROM books WHERE id = ? AND user_id = ?";
$stmt = $conn->prepare($sql);
$stmt->bind_param("ii", $book_id, $user_id);

// 7. Hantar 'response' berjaya atau gagal
if ($stmt->execute()) {
    if ($stmt->affected_rows > 0) {
        // Berjaya padam
        http_response_code(200); // OK
        echo json_encode(['success' => true, 'message' => 'Buku berjaya dipadam']);
    } else {
        // Buku tak ditemui atau bukan milik pengguna
        http_response_code(404); // Not Found
        echo json_encode(['success' => false, 'error' => 'Buku tidak ditemui atau anda tiada kebenaran']);
    }
} else {
    // Ralat server
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Ralat server']);
}

$stmt->close();
$conn->close();
exit();
?>