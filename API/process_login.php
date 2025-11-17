<?php
// Mula session DI ATAS SEKALI
session_start();

// 1. SET HEADER (WAJIB UNTUK API)
header("Access-Control-Allow-Origin: *"); // Benarkan semua (untuk development)
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

// Henti 'script' jika 'method' ialah OPTIONS (pre-flight check)
if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    exit(0);
}

// 2. SAMBUNG KE DB
// (Pastikan fail db.php juga ada dalam folder 'api/' ini)
include "db.php"; 

$error = '';
$response = []; // Sediakan array untuk JSON response

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    
    // 3. AMBIL DATA DARI $_POST
    // (Kita kekal guna $_POST, JavaScript akan hantar guna FormData)
    $username = $_POST['username'];
    $password_from_form = $_POST['password'];

    $sql = "SELECT id, username, password_hash FROM users WHERE username = ?";
    $stmt = $conn->prepare($sql);
    
    if ($stmt) {
        $stmt->bind_param("s", $username);
        $stmt->execute();
        $result = $stmt->get_result();

        if ($result->num_rows == 1) {
            $row = $result->fetch_assoc();
            $stored_hash = $row['password_hash'];

            // 4. SAHKAN PASSWORD
            if (password_verify($password_from_form, $stored_hash)) {
                
                // 5. BERJAYA! SET SESSION
                $_SESSION['username'] = $row['username'];
                $_SESSION['user_id'] = $row['id']; 
                
                // 6. HANTAR JSON BERJAYA
                // Tiada lagi 'header("Location: index.php")'
                $response['success'] = true;
                $response['message'] = 'Login successful!';
                $response['username'] = $row['username'];
                $response['user_id'] = $row['id'];
                echo json_encode($response);
                
            } else {
                // Password salah
                http_response_code(401); // 401 Unauthorized
                $response['success'] = false;
                $response['message'] = 'Wrong username or password!';
                echo json_encode($response);
            }
            
        } else {
            // Username tak wujud
            http_response_code(401); // 401 Unauthorized
            $response['success'] = false;
            $response['message'] = 'Wrong username or password!';
            echo json_encode($response);
        }
        
        $stmt->close();
        
    } else {
        http_response_code(500); // Internal Server Error
        $response['success'] = false;
        $response['message'] = 'System error. Please try again.';
        echo json_encode($response);
    }
    
    $conn->close();
} else {
    http_response_code(405); // Method Not Allowed
    $response['success'] = false;
    $response['message'] = 'Method not allowed.';
    echo json_encode($response);
}

// WAJIB exit selepas 'echo' JSON
exit();
?>