<?php
// Mula session DI ATAS SEKALI untuk akses session
session_start();

// 1. SET HEADER (WAJIB UNTUK API)
header("Access-Control-Allow-Origin: *"); 
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS"); // Benarkan GET atau POST
header("Access-Control-Allow-Headers: Content-Type");

// 2. Musnahkan session
session_unset(); // Buang semua pembolehubah session
session_destroy(); // Musnahkan session

// 3. Hantar JSON 'success'
// (Bukan 'header("Location: ...")')
http_response_code(200); // OK
echo json_encode([
    'success' => true,
    'message' => 'You have successfully logged out.'
]);

exit();
?>