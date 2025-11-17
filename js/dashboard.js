// js/dashboard.js

// 1. Tunggu semua HTML 'load'
document.addEventListener("DOMContentLoaded", function() {

    // --- PERUBAHAN BARU: 'Tangkap' Modal Custom ---
    const modalOverlay = document.getElementById('customModalOverlay');
    const modalTitle = document.getElementById('customModalTitle');
    const modalMessage = document.getElementById('customModalMessage');
    const modalCloseBtn = document.getElementById('customModalCloseBtn');
    // --- TAMAT PERUBAHAN ---

    // 2. Panggil fungsi untuk dapatkan data dashboard
    // Kita 'pass' modal ke dalam fungsi
    fetchDashboardData(modalOverlay, modalTitle, modalMessage);

    // --- KOD LOGOUT TELAH DIPADAM ---
    // (Fail 'auth.js' akan uruskan butang 'logout')


    // --- PERUBAHAN BARU: 'Listen' bila butang "OK" modal ditutup ---
    // (HANYA 'run' sekali bila laman 'load')
    modalCloseBtn.addEventListener('click', function() {
        // Cuma sembunyikan modal. 
        // Logik 'redirect' akan diletak di tempat lain.
        modalOverlay.classList.remove('show');
    });
    // --- TAMAT PERUBAHAN ---

});

// FUNGSI UTAMA: Panggil API dan isi data
// (Kita tambah 'parameter' modal)
function fetchDashboardData(modalOverlay, modalTitle, modalMessage) {
    
    const apiUrl = 'http://localhost/web-project/API/get_dashboard.php';

    fetch(apiUrl)
        .then(response => {
            // 'Check' jika session tamat (API hantar 401)
            if (response.status === 401) {
                
                // --- PERUBAHAN BARU (GANTI 'alert') ---
                // Setkan mesej & tajuk 'error' ke dalam 'body' modal
                modalTitle.textContent = "Session Expired";
                modalMessage.textContent = "Please log in again.";
                
                // Paparkan Modal
                modalOverlay.classList.add('show');
                
                // 'Listen' bila modal ditutup -> 'redirect'
                // Kita ganti 'listener' lama dengan yang spesifik ini
                document.getElementById('customModalCloseBtn').onclick = function() {
                    window.location.href = 'login.html';
                };
                // --- TAMAT PERUBAHAN ---

                throw new Error('Unauthorized'); // Hentikan 'script'
            }
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            return response.json(); // Tukar data API ke JSON
        })
        .then(data => {
            // 4. 'data' ialah objek JSON dari API
            console.log(data); // Boleh 'check' data di Console

            // 5. Masukkan data ke dalam HTML
            document.getElementById('username-display').textContent = data.username;
            document.getElementById('total-books').textContent = data.total_books;
            document.getElementById('total-stock').textContent = data.total_stock;
            
            // Format nilai 'value' ke RM
            let formattedValue = parseFloat(data.total_value).toFixed(2);
            document.getElementById('total-value').textContent = `RM ${formattedValue}`;

            // 6. 'Build' table stok rendah
            const tableBody = document.getElementById('low-stock-body');
            tableBody.innerHTML = ''; // Kosongkan "Memuatkan data..."

            if (data.low_stock_items.length > 0) {
                data.low_stock_items.forEach(item => {
                    tableBody.innerHTML += `
                        <tr>
                            <td>${item.title}</td>
                            <td style='color: red; font-weight: bold;'>${item.stock}</td>
                            <td><a href='edit_book.html?id=${item.id}' class='btn-edit'>Tambah Stok</a></td>
                        </tr>
                    `;
                });
            } else {
                // Jika tiada buku, papar mesej
                tableBody.innerHTML = "<tr><td colspan='3' style='text-align:center;'>Bagus! Tiada buku yang stoknya rendah.</td></tr>";
            }
        })
        .catch(error => {
            if (error.message !== 'Unauthorized') { // Jangan papar 'error' 'Unauthorized'
                console.error('Fetch error:', error);
                
                // --- PERUBAHAN BARU (UNTUK 'ERROR' LAIN) ---
                // Papar 'error' jika API gagal 'load'
                modalTitle.textContent = "Ralat Rangkaian";
                modalMessage.textContent = "Gagal memuatkan data dari server. Sila periksa sambungan internet/API.";
                modalOverlay.classList.add('show');
                
                // Pastikan bila 'close', ia cuma 'close' (bukan 'redirect')
                document.getElementById('customModalCloseBtn').onclick = function() {
                    modalOverlay.classList.remove('show');
                };
                // --- TAMAT PERUBAHAN ---
            }
        });
}