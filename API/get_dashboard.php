<?php
// Mula session DI ATAS SEKALI
session_start();

// 1. SET HEADER (WAJIB UNTUK API)
header("Access-Control-Allow-Origin: *"); 
header("Content-Type: application/json; charset=UTF-8");

// 2. SAMBUNG KE DB
include "db.php"; // (Pastikan 'db.php' ada dalam folder 'api/' ini)

// 3. SAHKAN PENGGUNA (Security)
if (!isset($_SESSION['user_id'])) {
    http_response_code(401); // 401 Unauthorized
    echo json_encode(['error' => 'Sila log masuk dahulu']);
    exit();
}

// Sediakan satu array untuk simpan semua data
$response = [];
$user_id = $_SESSION['user_id'];

// Simpan username untuk dipapar di frontend
$response['username'] = $_SESSION['username'];

// === AMBIL SEMUA DATA DARI KOD LAMA AWAK ===

// Query 1: Kira jumlah TAJUK buku
$stmt1 = $conn->prepare("SELECT COUNT(id) AS total_books FROM books WHERE user_id = ?");
$stmt1->bind_param("i", $user_id); $stmt1->execute();
$response['total_books'] = $stmt1->get_result()->fetch_assoc()['total_books'];
$stmt1->close();

// Query 2: Kira jumlah STOK
$stmt2 = $conn->prepare("SELECT SUM(stock) AS total_stock FROM books WHERE user_id = ?");
$stmt2->bind_param("i", $user_id); $stmt2->execute();
$total_stock = $stmt2->get_result()->fetch_assoc()['total_stock'];
$response['total_stock'] = $total_stock ? $total_stock : 0;
$stmt2->close();

// Query 3: Kira NILAI inventori
$stmt3 = $conn->prepare("SELECT SUM(price * stock) AS total_value FROM books WHERE user_id = ?");
$stmt3->bind_param("i", $user_id); $stmt3->execute();
$total_value = $stmt3->get_result()->fetch_assoc()['total_value'];
$response['total_value'] = $total_value ? $total_value : 0;
$stmt3->close();

// Query 4: Dapatkan senarai buku STOK RENDAH
$sql_low_stock = "SELECT id, title, stock FROM books WHERE stock <= 5 AND user_id = ? ORDER BY stock ASC";
$stmt4 = $conn->prepare($sql_low_stock);
$stmt4->bind_param("i", $user_id); $stmt4->execute();
$result_low_stock = $stmt4->get_result();

$low_stock_list = []; // Sediakan array untuk senarai buku
if ($result_low_stock->num_rows > 0) {
    while($row = $result_low_stock->fetch_assoc()) {
        $low_stock_list[] = $row; // Masukkan setiap baris dalam array
    }
}
$response['low_stock_items'] = $low_stock_list; // Masukkan array senarai buku ke response
$stmt4->close();

// === PENTING: Pulangkan semua data sebagai SATU JSON ===
http_response_code(200); // OK
echo json_encode($response);

$conn->close();
exit(); // Wajib ada exit()
?>