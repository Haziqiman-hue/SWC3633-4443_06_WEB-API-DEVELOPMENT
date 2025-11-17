// js/edit_book.js

// 0. Dapatkan ID buku dari URL
const urlParams = new URLSearchParams(window.location.search);
const bookId = urlParams.get('id');

// 1. 'Event' ini akan 'run' selepas 'auth.js' 'check' 'login'
document.addEventListener("DOMContentLoaded", function() {
    
    if (!bookId) {
        // Kita guna 'alert' di sini sebab modal mungkin belum 'setup'
        alert('Book ID not found.'); 
        window.location.href = 'report.html';
        return;
    }
    
    if (localStorage.getItem('user_id')) {
        loadBookData(); // Pergi 'fetch' data buku
        setupFormListener(); // Sediakan borang untuk 'submit'
    }
});

// FUNGSI 1: 'Fetch' data buku dan ISI borang
function loadBookData() {
    
    const apiUrl = `http://localhost/web-project/API/get_book_details.php?id=${bookId}`;

    fetch(apiUrl)
        .then(response => {
            if (response.status === 404) {
                throw new Error('Book not found or you do not have access.');
            }
            if (!response.ok) {
                throw new Error('Error ' + response.status);
            }
            return response.json();
        })
        .then(book => {
            // Isi data ke dalam borang
            document.getElementById('book-title-header').textContent = book.title;
            document.getElementById('title').value = book.title;
            document.getElementById('author').value = book.author;
            document.getElementById('category').value = book.category;
            document.getElementById('price').value = book.price;
            document.getElementById('stock').value = book.stock;
        })
        .catch(error => {
            console.error('Fetch error:', error);
            alert(error.message); // Guna 'alert' untuk 'error' 'load'
            window.location.href = 'report.html'; 
        });
}


// FUNGSI 2: 'Listen' pada 'submit' borang dan HANTAR data
function setupFormListener() {
    const form = document.getElementById('edit-book-form');
    const statusMessage = document.getElementById('form-status-message');
    const submitButton = document.getElementById('submit-button');

    // --- PERUBAHAN BARU: 'Tangkap' 2 Butang BARU ---
    const modalOverlay = document.getElementById('customModalOverlay');
    const modalTitle = document.getElementById('customModalTitle');
    const modalMessage = document.getElementById('customModalMessage');
    const modalPrimaryBtn = document.getElementById('customModalPrimaryBtn');
    const modalSecondaryBtn = document.getElementById('customModalSecondaryBtn');
    // --- TAMAT PERUBAHAN ---

    form.addEventListener('submit', function(event) {
        event.preventDefault(); 

        statusMessage.textContent = 'Updating...'; // (Tukar ke English)
        statusMessage.style.color = '#333';
        submitButton.disabled = true; 

        const updatedData = {
            title: document.getElementById('title').value,
            author: document.getElementById('author').value,
            category: document.getElementById('category').value,
            price: parseFloat(document.getElementById('price').value),
            stock: parseInt(document.getElementById('stock').value)
        };

        const apiUrl = `http://localhost/web-project/API/update_book.php?id=${bookId}`;

        fetch(apiUrl, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json' 
            },
            body: JSON.stringify(updatedData) 
        })
        .then(response => response.json()) 
        .then(data => {
            if (data.success) {
                
                // --- PERUBAHAN BARU (GANTI 'alert()') ---
                statusMessage.textContent = ''; // Kosongkan "Updating..."
                
                // 1. Setkan mesej & tajuk 'success' ke dalam modal
                modalTitle.textContent = "Update Successful!";
                modalMessage.textContent = data.message;
                
                // 2. Sediakan butang (Hanya 'OK')
                modalPrimaryBtn.textContent = "OK";
                modalSecondaryBtn.style.display = "none"; // Sembunyi Batal
                
                // 3. Paparkan Modal
                modalOverlay.classList.add('show');
                
                // 4. 'Listen' bila butang "OK" ditutup -> 'redirect'
                modalPrimaryBtn.onclick = function() {
                    window.location.href = 'report.html';
                };
                // --- TAMAT PERUBAHAN ---

            } else {
                // GAGAL (API pulangkan 'success: false')
                throw new Error(data.message || 'Update failed.');
            }
        })
        .catch(error => {
            // GAGAL (Network error)
            console.error('Update error:', error);
            
            // --- PERUBAHAN BARU (GANTI Teks Merah) ---
            // 1. Setkan mesej & tajuk 'error' ke dalam modal
            modalTitle.textContent = "Update Failed!";
            modalMessage.textContent = error.message;

            // 2. Sediakan butang (Hanya 'OK')
            modalPrimaryBtn.textContent = "OK";
            modalSecondaryBtn.style.display = "none";
            
            // 3. Paparkan Modal
            modalOverlay.classList.add('show');
            
            // 4. 'Listen' bila "OK" ditutup
            modalPrimaryBtn.onclick = function() {
                modalOverlay.classList.remove('show');
            };
            // --- TAMAT PERUBAHAN ---
            
            submitButton.disabled = false;
        });
    });
    
    // Pasang 'listener' 'default' (jika 'user' klik 'Batal')
    modalSecondaryBtn.onclick = function() {
        modalOverlay.classList.remove('show');
    };
}