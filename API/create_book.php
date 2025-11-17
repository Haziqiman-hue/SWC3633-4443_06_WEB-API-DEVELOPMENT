<?php

session_start();


header("Access-Control-Allow-Origin: *"); 
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");


if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    exit(0);
}


include 'db.php'; 

$response = []; /


if (!isset($_SESSION['user_id'])) {
    http_response_code(401); 
    $response['success'] = false;
    $response['message'] = 'Sila log masuk dahulu';
    echo json_encode($response);
    exit();
}


if ($_SERVER["REQUEST_METHOD"] == "POST") {
    
    
    $title = $_POST['title'];
    $author = $_POST['author'];
    $category = $_POST['category'];
    $price = $_POST['price'];
    $stock = $_POST['stock'];
    $user_id = $_SESSION['user_id'];

    
    $sql = "INSERT INTO books (title, author, category, price, stock, user_id) VALUES (?, ?, ?, ?, ?, ?)";
    $stmt = $conn->prepare($sql);

    if ($stmt) {
        
        $stmt->bind_param("sssdii", $title, $author, $category, $price, $stock, $user_id);

        
        if ($stmt->execute()) {
            /
            http_response_code(201); 
            $response['success'] = true;
            $response['message'] = "Buku '$title' telah berjaya ditambah!";
            echo json_encode($response);
        } else {
           
            http_response_code(500); 
            $response['success'] = false;
            $response['message'] = 'Gagal menambah buku: ' . $stmt->error;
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
 
    http_response_code(405); 
    $response['success'] = false;
    $response['message'] = 'Hanya method POST dibenarkan.';
    echo json_encode($response);
}


exit();
?>