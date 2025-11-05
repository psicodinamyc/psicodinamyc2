/**
 * Initialization script for Psi.Co.Di.Na.M.& C. website
 * Handles page-specific initializations like scroll functionality
 */

document.addEventListener('DOMContentLoaded', function() {
    console.log('Init script loaded, initializing page components');

    // Initialize scroll to top functionality
    const scrollToTopBtn = document.getElementById('scrollToTop');
    const scrollProgress = document.getElementById('scroll-progress');

    if (scrollToTopBtn && scrollProgress) {
        // Function to update scroll progress and button visibility
        function updateScrollElements() {
            const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
            const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
            const scrollPercent = (scrollTop / scrollHeight) * 100;

            // Update progress bar width
            scrollProgress.style.width = scrollPercent + '%';

            // Show/hide scroll to top button
            if (scrollTop > 300) {
                scrollToTopBtn.classList.add('show');
            } else {
                scrollToTopBtn.classList.remove('show');
            }
        }

        // Add scroll event listener
        window.addEventListener('scroll', updateScrollElements);

        // Add click event for scroll to top button
        scrollToTopBtn.addEventListener('click', function() {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });

        // Initial check
        updateScrollElements();
    }

    // Initialize any page-specific components
    console.log('Page initialization completed');
});