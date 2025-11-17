<?php
// Mula session DI ATAS SEKALI
session_start();

// 1. SET HEADER (Benarkan method PUT)
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: PUT, OPTIONS"); 
header("Access-Control-Allow-Headers: Content-Type");

// Henti 'script' jika 'method' ialah OPTIONS
if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    exit(0);
}

// 2. SAMBUNG KE DB
include 'db.php'; 

$response = [];

// 3. SAHKAN PENGGUNA
if (!isset($_SESSION['user_id'])) {
    http_response_code(401); 
    $response['success'] = false;
    $response['message'] = 'Sila log masuk dahulu';
    echo json_encode($response);
    exit();
}

// 4. Pastikan request method ialah PUT
if ($_SERVER["REQUEST_METHOD"] == "PUT") {
    
    // 5. Ambil ID dari URL (cth: ...update_book.php?id=123)
    if (!isset($_GET['id'])) {
        http_response_code(400); // Bad Request
        $response['success'] = false;
        $response['message'] = 'ID buku diperlukan';
        echo json_encode($response);
        exit();
    }
    $id = $_GET['id'];
    $user_id = $_SESSION['user_id'];

    // 6. Ambil data JSON yang dihantar dari 'fetch'
    $data = json_decode(file_get_contents('php://input'), true);

    // Ambil data dari JSON
    $title = $data['title'];
    $author = $data['author'];
    $category = $data['category'];
    $price = $data['price'];
    $stock = $data['stock'];
    
    // 7. Sediakan SQL 'UPDATE'
    $sql = "UPDATE books SET title = ?, author = ?, category = ?, price = ?, stock = ? WHERE id = ? AND user_id = ?";
    $stmt = $conn->prepare($sql);
    
    if ($stmt) {
        // 's'tring, 's'tring, 's'tring, 'd'ouble, 'i'nt (UNTUK SET)
        // 'i'nt (WHERE id=?), 'i'nt (WHERE user_id=?)
        // Total: sssdiii
        $stmt->bind_param("sssdiii", $title, $author, $category, $price, $stock, $id, $user_id);
        
        // 8. Laksanakan (Execute)
        if ($stmt->execute()) {
            if ($stmt->affected_rows > 0) {
                // BERJAYA: Hantar JSON 'success'
                http_response_code(200); // OK
                $response['success'] = true;
                $response['message'] = "Buku '$title' telah berjaya dikemaskini!";
            } else {
                // Berjaya 'execute' tapi tiada baris 'affected'
                // (Mungkin 'user' tak ubah apa-apa, atau ID salah)
                http_response_code(200); // OK
                $response['success'] = true; 
                $response['message'] = 'Tiada perubahan dikesan.';
            }
            echo json_encode($response);
            
        } else {
            // GAGAL: (cth: ralat database)
            http_response_code(500); 
            $response['success'] = false;
            $response['message'] = 'Gagal kemaskini: ' . $stmt->error;
            echo json_encode($response);
        }
        $stmt->close();
    } else {
        http_response_code(500); 
        $response['success'] = false;
        $response['message'] = 'Ralat pada sistem (prepare fail).';
        echo json_encode($response);
    }
    
    $conn->close();

} else {
    http_response_code(405); // Method Not Allowed
    $response['success'] = false;
    $response['message'] = 'Hanya method PUT dibenarkan.';
    echo json_encode($response);
}

// WAJIB exit
exit();
?>