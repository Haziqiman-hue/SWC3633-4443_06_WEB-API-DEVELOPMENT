// js/login.js

document.addEventListener("DOMContentLoaded", function() {

    const loginForm = document.getElementById('login-form');

    // --- PERUBAHAN BARU: 'Tangkap' 2 Butang BARU ---
    const modalOverlay = document.getElementById('customModalOverlay');
    const modalTitle = document.getElementById('customModalTitle');
    const modalMessage = document.getElementById('customModalMessage');
    const modalPrimaryBtn = document.getElementById('customModalPrimaryBtn');
    const modalSecondaryBtn = document.getElementById('customModalSecondaryBtn');
    // --- TAMAT PERUBAHAN ---


    loginForm.addEventListener('submit', function(event) {
        
        event.preventDefault();
        const formData = new FormData(loginForm);

        fetch('http://localhost/web-project/API/process_login.php', {
            method: 'POST',
            body: formData
        })
        .then(response => { 
            if (!response.ok) {
                return response.json().then(errData => {
                    throw new Error(errData.message || 'Ralat server');
                });
            }
            return response.json(); 
        })
        .then(data => {
            // 7. DATA BERJAYA DIPROSES
            localStorage.setItem('username', data.username);
            localStorage.setItem('user_id', data.user_id);

            // --- PERUBAHAN BARU: Guna 1 Butang (OK) ---
            modalTitle.textContent = "Login Successful!";
            modalMessage.textContent = "Welcome, " + data.username + "!";
            modalPrimaryBtn.textContent = "OK";
            modalSecondaryBtn.style.display = "none"; // Sembunyi Batal
            modalOverlay.classList.add('show');
            
            modalPrimaryBtn.onclick = function() {
                window.location.href = 'index.html'; 
            };
            // --- TAMAT PERUBAHAN ---
        })
        .catch(error => {
            // 8. JIKA ADA 'ERROR'
            
            // --- PERUBAHAN BARU: Guna 1 Butang (OK) ---
            modalTitle.textContent = "Login Failed";
            modalMessage.textContent = error.message; // Cth: "Username atau password salah!"
            modalPrimaryBtn.textContent = "OK";
            modalSecondaryBtn.style.display = "none"; // Sembunyi Batal
            modalOverlay.classList.add('show');
            
            // 'Listen' bila butang "OK" ditutup -> 'close' sahaja
            modalPrimaryBtn.onclick = function() {
                modalOverlay.classList.remove('show');
            };
            // --- TAMAT PERUBAHAN ---
        });
    });
});