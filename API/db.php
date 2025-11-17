<?php
$host = "localhost";
$user = "root";
$pass = "";
$dbname = "book_inventory";

$conn = mysqli_connect($host, $user, $pass, $dbname);

// 1. Semak sambungan dulu
if (!$conn) {
  die("Database connection failed: " . mysqli_connect_error());
}

// 2. (CADANGAN) Tetapkan character set kepada utf8mb4
mysqli_set_charset($conn, "utf8mb4");

// Sambungan sedia untuk digunakan...
?>