<?php
// Mula session DI ATAS SEKALI
session_start();

// 1. SET HEADER (WAJIB UNTUK API)
header("Access-Control-Allow-Origin: *"); 
header("Content-Type: application/json; charset=UTF-8");

// 2. SAMBUNG KE DB
include "db.php"; // (Pastikan 'db.php' ada dalam folder 'api/' ini)

// 3. SAHKAN PENGGUNA
if (!isset($_SESSION['user_id'])) {
    http_response_code(401); // Unauthorized
    echo json_encode(['error' => 'Sila log masuk dahulu']);
    exit();
}

$user_id = $_SESSION['user_id'];
$books_array = []; // Sediakan array kosong

// 4. Query untuk dapatkan semua buku
$sql = "SELECT id, title, author, category, price, stock FROM books WHERE user_id = ? ORDER BY title ASC";
$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $user_id);
$stmt->execute();
$result = $stmt->get_result();

// 5. Masukkan semua data dari database ke dalam array
if ($result->num_rows > 0) {
    while($row = $result->fetch_assoc()) {
        // Betulkan 'price' jadi nombor (bukan string)
        $row['price'] = (float)$row['price']; 
        $books_array[] = $row;
    }
}

// 6. Pulangkan data sebagai JSON
http_response_code(200); // OK
echo json_encode($books_array);

$stmt->close();
$conn->close();
exit();
?>