// js/auth.js

// 'Tangkap' elemen modal di 'scope' global
const modalOverlay = document.getElementById('customModalOverlay');
const modalTitle = document.getElementById('customModalTitle');
const modalMessage = document.getElementById('customModalMessage');

// --- PERUBAHAN BARU: 'Tangkap' 2 Butang ---
const modalPrimaryBtn = document.getElementById('customModalPrimaryBtn');
const modalSecondaryBtn = document.getElementById('customModalSecondaryBtn');
// --- TAMAT PERUBAHAN ---

// 1. FUNGSI UNTUK 'CHECK' STATUS LOG MASUK
function checkLoginStatus() {
    const userId = localStorage.getItem('user_id');
    const username = localStorage.getItem('username');

    if (!userId || !username) {
        
        // Paparkan modal 'error' (Hanya 1 butang OK)
        modalTitle.textContent = "Session Required";
        modalMessage.textContent = "You need to log in to view this page.";
        modalPrimaryBtn.textContent = "OK";
        modalSecondaryBtn.style.display = "none"; // SEMBUNYIKAN Batal
        modalOverlay.classList.add('show');
        
        // 'Listen' bila butang "OK" modal ditutup
        modalPrimaryBtn.onclick = function() {
            window.location.href = 'login.html';
        };

        return false; // Hentikan
    }
    return true; // Jika 'user' wujud
}

// 2. FUNGSI UNTUK URUSKAN 'LOGOUT'
function setupLogoutButton() {
    const logoutButton = document.getElementById('logoutbtn');
    
    if (logoutButton) {
        logoutButton.addEventListener('click', function() {
            
            // --- PERUBAHAN BARU (GANTI 'confirm()') ---
            
            // 1. Setkan mesej & tajuk 'confirm'
            modalTitle.textContent = "Confirm Log Out";
            modalMessage.textContent = "Are you sure you want to log out?";
            
            // 2. Sediakan butang
            modalPrimaryBtn.textContent = "Yes, Log Out";
            modalSecondaryBtn.textContent = "Cancelled";
            modalSecondaryBtn.style.display = "inline-block"; // TUNJUKKAN Batal
            
            // 3. Paparkan Modal
            modalOverlay.classList.add('show');
            
            // 4. 'Listen' untuk "Ya, Log Keluar"
            modalPrimaryBtn.onclick = function() {
                // Sembunyikan modal
                modalOverlay.classList.remove('show');
                
                // Jalankan 'fetch' 'logout'
                fetchLogoutAPI();
            };
            
            // 5. 'Listen' untuk "Batal"
            modalSecondaryBtn.onclick = function() {
                // Sembunyikan modal dan butang 'Batal'
                modalOverlay.classList.remove('show');
                modalSecondaryBtn.style.display = "none";
                // Tiada 'action' lain
            };
            
            // --- TAMAT PERUBAHAN ---
        });
    }
}

// FUNGSI BARU: Asingkan 'fetch' 'logout'
function fetchLogoutAPI() {
    fetch('http://localhost/web-project/API/logout.php')
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                // Paparkan modal 'success' (Hanya 1 butang OK)
                modalTitle.textContent = "Success";
                modalMessage.textContent = "You have been logged out successfully.";
                modalPrimaryBtn.textContent = "OK";
                modalSecondaryBtn.style.display = "none";
                modalOverlay.classList.add('show');
                
                modalPrimaryBtn.onclick = function() {
                    localStorage.removeItem('user_id');
                    localStorage.removeItem('username');
                    window.location.href = 'login.html';
                };
            }
        })
        .catch(error => {
            console.error('Logout API error:', error);
            localStorage.removeItem('user_id');
            localStorage.removeItem('username');
            window.location.href = 'login.html';
        });
}

// 3. JALANKAN FUNGSI
const currentPage = window.location.pathname.split('/').pop();
if (currentPage !== 'login.html' && currentPage !== 'register.html') {
    if (checkLoginStatus()) {
        setupLogoutButton();
    }
}