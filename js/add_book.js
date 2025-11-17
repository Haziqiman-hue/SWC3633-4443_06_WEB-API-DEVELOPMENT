document.addEventListener("DOMContentLoaded", function() {
    if (localStorage.getItem('user_id')) {
        setupFormListener();
    }
});

function setupFormListener() {
    const form = document.getElementById('add-book-form');
    const statusMessage = document.getElementById('form-status-message');
    const submitButton = document.getElementById('submit-button');

    // --- PEMBETULAN: 'Tangkap' 2 Butang BARU ---
    const modalOverlay = document.getElementById('customModalOverlay');
    const modalTitle = document.getElementById('customModalTitle');
    const modalMessage = document.getElementById('customModalMessage');
    const modalPrimaryBtn = document.getElementById('customModalPrimaryBtn');
    const modalSecondaryBtn = document.getElementById('customModalSecondaryBtn');
    

    form.addEventListener('submit', function(event) {
        event.preventDefault(); 
        
        
        statusMessage.textContent = 'Saving...'; 
        statusMessage.style.color = '#333';
        submitButton.disabled = true;
        submitButton.textContent = 'Processing...';

        const formData = new FormData(form);
        const apiUrl = 'http://localhost/web-project/API/create_book.php';

        fetch(apiUrl, {
            method: 'POST',
            body: formData
        })
        .then(response => {
            if (!response.ok) {
                return response.json().then(errData => {
                    throw new Error(errData.message || 'Server error. Please try again.');
                });
            }
            return response.json();
        })
        .then(data => {
            
            statusMessage.textContent = ''; 
            
            
            modalTitle.textContent = "Added Successfully!"; 
            modalMessage.textContent = data.message; 
            
            modalPrimaryBtn.textContent = "OK";
            modalSecondaryBtn.style.display = "none"; 
            modalOverlay.classList.add('show');
            form.reset(); 
            
        })
        .catch(error => {
            
            statusMessage.textContent = ''; 
            
            
            modalTitle.textContent = "Error!"; 
            modalMessage.textContent = error.message;

            modalPrimaryBtn.textContent = "OK";
            modalSecondaryBtn.style.display = "none"; // Sembunyi Batal
            
            modalOverlay.classList.add('show');
            
        })
        .finally(() => {
            
            submitButton.disabled = false;
            submitButton.textContent = 'Add Book'; 
        });
    });

 
    modalPrimaryBtn.onclick = function() {
        modalOverlay.classList.remove('show');
    };
    
    modalSecondaryBtn.onclick = function() {
        modalOverlay.classList.remove('show');
    };
    
}