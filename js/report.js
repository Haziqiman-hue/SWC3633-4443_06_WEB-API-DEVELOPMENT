document.addEventListener("DOMContentLoaded", function() {
    
    
    const modalOverlay = document.getElementById('customModalOverlay');
    const modalTitle = document.getElementById('customModalTitle');
    const modalMessage = document.getElementById('customModalMessage');
    const modalPrimaryBtn = document.getElementById('customModalPrimaryBtn');
    const modalSecondaryBtn = document.getElementById('customModalSecondaryBtn');
    

    if (localStorage.getItem('user_id')) {
        
        fetchBooks(modalOverlay, modalTitle, modalMessage, modalPrimaryBtn, modalSecondaryBtn);
    }
    
    
    modalPrimaryBtn.onclick = function() {
        modalOverlay.classList.remove('show');
    };
    modalSecondaryBtn.onclick = function() {
        modalOverlay.classList.remove('show');
    };
});


function fetchBooks(modalOverlay, modalTitle, modalMessage, modalPrimaryBtn, modalSecondaryBtn) {
    
    const apiUrl = 'http://localhost/web-project/API/get_all_books.php';

    fetch(apiUrl)
        .then(response => {
            if (response.status === 401) {
                
                modalTitle.textContent = "Session Expired";
                modalMessage.textContent = "Please log in again.";
                modalPrimaryBtn.textContent = "OK";
                modalSecondaryBtn.style.display = "none";
                modalOverlay.classList.add('show');
                
                modalPrimaryBtn.onclick = function() {
                    window.location.href = 'login.html';
                };
               
                throw new Error('Unauthorized');
            }
            if (!response.ok) {
                throw new Error('Network response error');
            }
            return response.json();
        })
        .then(books => {
            const tableBody = document.getElementById('book-table-body');
            tableBody.innerHTML = ''; 
            
            let no = 1;
            if (books.length > 0) {
                books.forEach(book => {
                    const row = document.createElement('tr');
                    row.innerHTML = `
                        <td>${no}</td>
                        <td>${book.id}</td>
                        <td>${book.title}</td>
                        <td>${book.author}</td>
                        <td>${book.category}</td>
                        <td>${book.price.toFixed(2)}</td>
                        <td>${book.stock}</td>
                        <td>
                            <a href='edit_book.html?id=${book.id}' class='btn-edit'>Edit</a> 
                            <button class='btn-delete' data-id='${book.id}' data-title='${book.title}'>Delete</button>
                        </td>
                    `;
                    tableBody.appendChild(row);
                    no++;
                });
            } else {
                tableBody.innerHTML = "<tr><td colspan='8' style='text-align:center;'>No books found in inventory.</td></tr>";
            }

            
            addDeleteListeners(modalOverlay, modalTitle, modalMessage, modalPrimaryBtn, modalSecondaryBtn);
        })
        .catch(error => {
            if (error.message !== 'Unauthorized') {
                console.error('Fetch error:', error);
                
                modalTitle.textContent = "Network Error";
                modalMessage.textContent = "Failed to load data from server.";
                modalPrimaryBtn.textContent = "OK";
                modalSecondaryBtn.style.display = "none";
                modalOverlay.classList.add('show');
                
                modalPrimaryBtn.onclick = function() {
                    modalOverlay.classList.remove('show');
                };
                
            }
        });
}


function addDeleteListeners(modalOverlay, modalTitle, modalMessage, modalPrimaryBtn, modalSecondaryBtn) {
    const deleteButtons = document.querySelectorAll('.btn-delete');
    deleteButtons.forEach(button => {
        button.addEventListener('click', function() {
            const bookId = this.dataset.id;
            const bookTitle = this.dataset.title;

            
            modalTitle.textContent = "Confirm Deletion";
            modalMessage.textContent = `Are you sure you want to delete "${bookTitle}" (ID: ${bookId})?`;
            
            
            modalPrimaryBtn.textContent = "Yes, Delete";
            modalSecondaryBtn.textContent = "Cancel";
            modalSecondaryBtn.style.display = "inline-block"; // Tunjuk Batal
            
            
            modalOverlay.classList.add('show');
            
            
            modalPrimaryBtn.onclick = function() {
                
                modalOverlay.classList.remove('show');
                fetchDelete(bookId, modalOverlay, modalTitle, modalMessage, modalPrimaryBtn, modalSecondaryBtn);
            };
            
            
            modalSecondaryBtn.onclick = function() {
                modalOverlay.classList.remove('show');
            };
            
        });
    });
}


function fetchDelete(bookId, modalOverlay, modalTitle, modalMessage, modalPrimaryBtn, modalSecondaryBtn) {
    const deleteApiUrl = `http://localhost/web-project/API/delete_book.php?id=${bookId}`;

    fetch(deleteApiUrl, {
        method: 'DELETE'
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            
            modalTitle.textContent = "Deleted Successfully";
            modalMessage.textContent = data.message;
            modalPrimaryBtn.textContent = "OK";
            modalSecondaryBtn.style.display = "none";
            modalOverlay.classList.add('show');
            
            modalPrimaryBtn.onclick = function() {
                modalOverlay.classList.remove('show');
                
                fetchBooks(modalOverlay, modalTitle, modalMessage, modalPrimaryBtn, modalSecondaryBtn);
            };
            
        } else {
            
            modalTitle.textContent = "Delete Failed";
            modalMessage.textContent = 'Failed to delete: ' + data.error;
            modalPrimaryBtn.textContent = "OK";
            modalSecondaryBtn.style.display = "none";
            modalOverlay.classList.add('show');
            modalPrimaryBtn.onclick = function() { modalOverlay.classList.remove('show'); };
            
        }
    })
    .catch(error => {
        console.error('Delete error:', error);
        
        modalTitle.textContent = "Error";
        
        modalMessage.textContent = "An error occurred while trying to delete."; 
        modalPrimaryBtn.textContent = "OK";
        modalSecondaryBtn.style.display = "none";
        modalOverlay.classList.add('show');
        modalPrimaryBtn.onclick = function() { modalOverlay.classList.remove('show'); };
        
    });
}