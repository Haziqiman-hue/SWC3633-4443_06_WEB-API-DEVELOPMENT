// js/faq.js
// Kod ini mengawal 'accordion' buka-tutup

// Tunggu semua HTML siap 'load'
document.addEventListener("DOMContentLoaded", function() {
    
    // Dapatkan semua soalan
    const questions = document.querySelectorAll(".faq-question");

    questions.forEach(function(question) {
      // Apabila soalan diklik
      question.addEventListener("click", function() {
        
        // Dapatkan 'parent' (iaitu .faq-item-js)
        const item = this.parentElement;
        
        // Toggle class 'active' pada parent
        item.classList.toggle("active");

        // Bonus: Tutup accordion lain (jika mahu 'uncomment')
        // questions.forEach(function(otherQuestion) {
        //   if (otherQuestion !== question) {
        //     otherQuestion.parentElement.classList.remove("active");
        //   }
        // });

      });
    });

});