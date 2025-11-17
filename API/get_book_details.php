<?php
// Mula session DI ATAS SEKALI
session_start();

// 1. SET HEADER
header("Access-Control-Allow-Origin: *"); 
header("Content-Type: application/json; charset=UTF-8");

// 2. SAMBUNG KE DB
include "db.php"; 

// 3. SAHKAN PENGGUNA
if (!isset($_SESSION['user_id'])) {
    http_response_code(401); // Unauthorized
    echo json_encode(['error' => 'Sila log masuk dahulu']);
    exit();
}

// 4. Periksa jika 'id' wujud dalam URL
if (!isset($_GET['id'])) {
    http_response_code(400); // Bad Request
    echo json_encode(['error' => 'ID buku diperlukan']);
    exit();
}

$book_id = $_GET['id'];
$user_id = $_SESSION['user_id'];

// 5. Tarik data buku dari database
$sql = "SELECT id, title, author, category, price, stock FROM books WHERE id = ? AND user_id = ?";
$stmt = $conn->prepare($sql);

if ($stmt) {
    $stmt->bind_param("ii", $book_id, $user_id);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows == 1) {
        $book = $result->fetch_assoc();
        // BERJAYA: Hantar data buku sebagai JSON
        http_response_code(200); // OK
        echo json_encode($book);
    } else {
        // Jika ID buku tak wujud atau bukan milik user
        http_response_code(404); // Not Found
        echo json_encode(['error' => 'Buku tidak ditemui atau anda tiada hak akses']);
    }
    $stmt->close();
} else {
    // Ralat server
    http_response_code(500);
    echo json_encode(['error' => 'Ralat sistem database']);
}

$conn->close();
exit();
?>