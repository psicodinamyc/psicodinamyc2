// Theme Toggle Functionality
class ThemeManager {
    constructor() {
        this.currentTheme = localStorage.getItem('theme') || 'dark';
        this.init();
    }

    init() {
        // Preload background images
        this.preloadImages();
        
        // Apply saved theme
        this.applyTheme(this.currentTheme);
        
        // Setup event listeners
        this.setupEventListeners();
    }

    preloadImages() {
        const darkImg = new Image();
        const lightImg = new Image();
        
        darkImg.src = 'assets/media/images/dark_mode.jpg';
        lightImg.src = 'assets/media/images/light_mode.jpg';
        
        console.log('Background images preloaded');
    }

    setupEventListeners() {
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', () => this.toggleTheme());
        }
    }

    toggleTheme() {
        this.currentTheme = this.currentTheme === 'dark' ? 'light' : 'dark';
        this.applyTheme(this.currentTheme);
        this.saveTheme();
        this.animateToggle();
    }

    applyTheme(theme) {
        const body = document.documentElement;
        const themeIcon = document.getElementById('themeIcon');
        const videoBackground = document.querySelector('.video-background');
        
        console.log('Applying theme:', theme); // Debug log
        
        if (theme === 'light') {
            body.setAttribute('data-theme', 'light');
            if (themeIcon) {
                themeIcon.className = 'bi bi-moon-fill';
            }
            // Switch to light background image
            if (videoBackground) {
                videoBackground.style.backgroundImage = "url('assets/media/images/light_mode.jpg')";
                videoBackground.style.backgroundColor = '#f8f9fa';
                
                // Add enhanced glass effect for light mode
                const overlay = videoBackground.querySelector('::after') || videoBackground;
                videoBackground.style.setProperty('--bg-overlay-current', 'rgba(255, 255, 255, 0.15)');
                
                console.log('Light mode background applied with enhanced glass effect');
            }
        } else {
            body.removeAttribute('data-theme');
            if (themeIcon) {
                themeIcon.className = 'bi bi-sun-fill';
            }
            // Switch to dark background image
            if (videoBackground) {
                videoBackground.style.backgroundImage = "url('assets/media/images/dark_mode.jpg')";
                videoBackground.style.backgroundColor = '#1a1a2e';
                
                // Reset to dark overlay
                videoBackground.style.setProperty('--bg-overlay-current', 'rgba(0, 0, 0, 0.3)');
                
                console.log('Dark mode background applied');
            }
        }
        
        this.currentTheme = theme;
    }

    saveTheme() {
        localStorage.setItem('theme', this.currentTheme);
    }

    animateToggle() {
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) {
            themeToggle.style.transform = 'scale(0.9)';
            setTimeout(() => {
                themeToggle.style.transform = 'scale(1)';
            }, 150);
        }
    }

    // Method to get current theme
    getCurrentTheme() {
        return this.currentTheme;
    }

    // Method to check if dark theme is active
    isDarkTheme() {
        return this.currentTheme === 'dark';
    }

    // Method to force set theme (useful for external calls)
    setTheme(theme) {
        if (theme === 'dark' || theme === 'light') {
            this.applyTheme(theme);
            this.saveTheme();
        }
    }
}

// Initialize theme manager when DOM is loaded
let themeManager;
document.addEventListener('DOMContentLoaded', () => {
    themeManager = new ThemeManager();
});

// Export to global scope for external access
window.themeManager = themeManager;

// Add smooth transition styles
const themeStyles = document.createElement('style');
themeStyles.textContent = `
    * {
        transition: background-color 0.3s ease, color 0.3s ease, border-color 0.3s ease !important;
    }
    
    .theme-toggle {
        position: relative;
        overflow: hidden;
    }
    
    .theme-toggle::before {
        content: '';
        position: absolute;
        top: 50%;
        left: 50%;
        width: 0;
        height: 0;
        background: radial-gradient(circle, rgba(255,255,255,0.3) 0%, transparent 70%);
        border-radius: 50%;
        transform: translate(-50%, -50%);
        transition: all 0.3s ease;
        z-index: 0;
    }
    
    .theme-toggle:hover::before {
        width: 100%;
        height: 100%;
    }
    
    .theme-transition {
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
    }
`;
document.head.appendChild(themeStyles);

// Initialize theme manager when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded, initializing theme manager');
    window.themeManager = new ThemeManager();
    
    // Force apply background after a short delay to ensure elements are ready
    setTimeout(() => {
        if (window.themeManager) {
            console.log('Forcing background application for current theme:', window.themeManager.currentTheme);
            window.themeManager.applyTheme(window.themeManager.currentTheme);
        }
    }, 100);
});
