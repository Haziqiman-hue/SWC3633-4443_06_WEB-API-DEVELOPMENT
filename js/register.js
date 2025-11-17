// js/register.js

document.addEventListener("DOMContentLoaded", function() {

    const registerForm = document.getElementById('register-form');
    const registerButton = document.getElementById('register-button');

    // --- PERUBAHAN BARU: 'Tangkap' 2 Butang BARU ---
    const modalOverlay = document.getElementById('customModalOverlay');
    const modalTitle = document.getElementById('customModalTitle');
    const modalMessage = document.getElementById('customModalMessage');
    const modalPrimaryBtn = document.getElementById('customModalPrimaryBtn');
    const modalSecondaryBtn = document.getElementById('customModalSecondaryBtn');
    // --- TAMAT PERUBAHAN ---

    registerForm.addEventListener('submit', function(event) {
        event.preventDefault(); 

        registerButton.textContent = 'Mendaftar...';
        registerButton.disabled = true;

        const formData = new FormData(registerForm);

        fetch('http://localhost/web-project/API/process_register.php', {
            method: 'POST',
            body: formData
        })
        .then(response => {
            if (!response.ok) {
                return response.json().then(errData => {
                    throw new Error(errData.message || 'Ralat pendaftaran tidak diketahui');
                });
            }
            return response.json();
        })
        .then(data => {
            // --- PERUBAHAN BARU (GANTI 'alert') ---
            console.log(data);
            
            // 1. Setkan mesej & tajuk 'success' ke dalam modal
            modalTitle.textContent = "Pendaftaran Berjaya!";
            modalMessage.textContent = data.message; // Papar "Pendaftaran berjaya! Sila log masuk."
            
            // 2. Sediakan butang (Hanya 'OK')
            modalPrimaryBtn.textContent = "OK";
            modalSecondaryBtn.style.display = "none"; // Sembunyi Batal
            
            // 3. Paparkan Modal
            modalOverlay.classList.add('show');
            
            // 4. 'Listen' bila butang "OK" ditutup -> 'redirect'
            modalPrimaryBtn.onclick = function() {
                window.location.href = 'login.html';
            };
            // --- TAMAT PERUBAHAN ---
        })
        .catch(error => {
            // --- PERUBAHAN BARU (GANTI Teks Merah) ---
            console.error('Error:', error);
            
            // 1. Setkan mesej & tajuk 'error' ke dalam modal
            modalTitle.textContent = "Pendaftaran Gagal!";
            modalMessage.textContent = error.message; // Papar "Username atau email telah wujud"

            // 2. Sediakan butang (Hanya 'OK')
            modalPrimaryBtn.textContent = "OK";
            modalSecondaryBtn.style.display = "none"; // Sembunyi Batal
            
            // 3. Paparkan Modal
            modalOverlay.classList.add('show');
            
            // 4. 'Listen' bila butang "OK" ditutup -> 'close' sahaja
            modalPrimaryBtn.onclick = function() {
                modalOverlay.classList.remove('show');
            };
            // --- TAMAT PERUBAHAN ---

            // Kembalikan butang ke keadaan asal
            registerButton.textContent = 'Daftar';
            registerButton.disabled = false;
        });
    });
});