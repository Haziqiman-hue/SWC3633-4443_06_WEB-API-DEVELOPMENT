<?php
/* api/process_register.php */

// 1. SET HEADER (WAJIB UNTUK API)
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

// Henti 'script' jika 'method' ialah OPTIONS
if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    exit(0);
}

// 2. Panggil fail sambungan database (dari dalam folder 'api/')
include 'db.php'; 

$response = []; // Sediakan array untuk JSON

// 3. Semak jika data dihantar guna kaedah POST
if ($_SERVER["REQUEST_METHOD"] == "POST") {
    
    // 4. Ambil data dari borang
    $username = $_POST['username'];
    $email = $_POST['email'];
    $password = $_POST['password'];

    // 5. HASH password
    $password_hash = password_hash($password, PASSWORD_DEFAULT);

    // 6. Sediakan SQL Statement
    $sql = "INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)";
    $stmt = $conn->prepare($sql);
    
    if ($stmt) {
        $stmt->bind_param("sss", $username, $email, $password_hash);

        // 7. Laksanakan (Execute) statement
        if ($stmt->execute()) {
            // BERJAYA: Hantar JSON 'success'
            $response['success'] = true;
            $response['message'] = 'Pendaftaran berjaya! Sila log masuk.';
            echo json_encode($response);
        } else {
            // GAGAL: (cth: username/email sudah wujud)
            // Hantar JSON 'error' dengan status 409 (Conflict)
            http_response_code(409); 
            $response['success'] = false;
            // Kita 'check' kod 'error' 1062 untuk 'Duplicate entry'
            if($conn->errno == 1062) {
                $response['message'] = 'Pendaftaran gagal: Username atau email tersebut telah wujud.';
            } else {
                $response['message'] = 'Pendaftaran gagal: ' . $stmt->error;
            }
            echo json_encode($response);
        }
        $stmt->close();
        
    } else {
        // GAGAL: Ralat 'prepare statement'
        http_response_code(500); // Internal Server Error
        $response['success'] = false;
        $response['message'] = 'Ralat pada sistem (prepare fail).';
        echo json_encode($response);
    }

    $conn->close();
    
} else {
    // GAGAL: Bukan method POST
    http_response_code(405); // Method Not Allowed
    $response['success'] = false;
    $response['message'] = 'Hanya method POST dibenarkan.';
    echo json_encode($response);
}

// WAJIB exit
exit();
?>