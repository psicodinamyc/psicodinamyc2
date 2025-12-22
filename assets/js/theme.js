// Theme Manager - Universal Theme System for Psi.Co.Di.Na.M.& C.
// Handles dark/light mode with persistence and automatic path detection

class ThemeManager {
    constructor() {
        this.currentTheme = localStorage.getItem('theme') || 'dark';
        this.transitionTimer = null;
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
        const basePath = this.getBasePath();
        
        darkImg.onload = () => console.log('Dark mode image loaded successfully');
        darkImg.onerror = () => console.error('Failed to load dark mode image');
        darkImg.src = `${basePath}assets/media/images/dark_mode.jpg`;
        
        lightImg.onload = () => console.log('Light mode image loaded successfully');
        lightImg.onerror = () => console.error('Failed to load light mode image');
        lightImg.src = `${basePath}assets/media/images/light_mode.jpg`;
        
        console.log('Background images preloading with base path:', basePath);
    }

    setupEventListeners() {
        // Wait for DOM to be ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.bindThemeToggle());
        } else {
            this.bindThemeToggle();
        }
    }

    bindThemeToggle() {
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) {
            console.log('Theme toggle button found, binding click event');
            themeToggle.addEventListener('click', (e) => {
                e.preventDefault();
                this.toggleTheme();
            });
        } else {
            console.warn('Theme toggle button not found in DOM');
            // Retry after a short delay
            setTimeout(() => {
                const retryToggle = document.getElementById('themeToggle');
                if (retryToggle) {
                    console.log('Theme toggle button found on retry, binding click event');
                    retryToggle.addEventListener('click', (e) => {
                        e.preventDefault();
                        this.toggleTheme();
                    });
                }
            }, 500);
        }
    }

    toggleTheme() {
        const root = document.documentElement;
        root.classList.add('theme-transitioning');
        this.currentTheme = this.currentTheme === 'dark' ? 'light' : 'dark';
        this.applyTheme(this.currentTheme);
        this.saveTheme();
        this.animateToggle();
        clearTimeout(this.transitionTimer);
        this.transitionTimer = setTimeout(() => {
            root.classList.remove('theme-transitioning');
        }, 700);
    }

    applyTheme(theme) {
        const body = document.documentElement;
        const themeIcon = document.getElementById('themeIcon');
        const videoBackground = document.querySelector('.background-image');
        
        console.log('Applying theme:', theme);
        
        if (theme === 'light') {
            body.setAttribute('data-theme', 'light');
            if (themeIcon) {
                themeIcon.className = 'bi bi-moon-fill icon-hover icon-lg icon-accent';
                console.log('Updated theme icon to moon (light mode)');
            } else {
                console.warn('Theme icon element not found');
            }
            
            // Switch to light background image
            if (videoBackground) {
                const basePath = this.getBasePath();
                videoBackground.style.backgroundImage = `url('${basePath}assets/media/images/light_mode.jpg')`;
                videoBackground.style.backgroundSize = 'cover';
                videoBackground.style.backgroundPosition = 'center center';
                videoBackground.style.backgroundRepeat = 'no-repeat';
                videoBackground.style.backgroundAttachment = 'fixed';
                videoBackground.style.position = 'fixed';
                videoBackground.style.top = '0';
                videoBackground.style.left = '0';
                videoBackground.style.width = '100vw';
                videoBackground.style.height = '100vh';
                videoBackground.style.zIndex = '-1';
                videoBackground.style.backgroundColor = '#f8f9fa';
                videoBackground.style.setProperty('--bg-overlay-current', 'rgba(255, 255, 255, 0.15)');
                console.log('Light mode background applied');
            } else {
                console.warn('Background image element not found');
            }
        } else {
            body.setAttribute('data-theme', 'dark');
            if (themeIcon) {
                themeIcon.className = 'bi bi-sun-fill icon-hover icon-lg icon-accent';
                console.log('Updated theme icon to sun (dark mode)');
            } else {
                console.warn('Theme icon element not found');
            }
            
            // Switch to dark background image
            if (videoBackground) {
                const basePath = this.getBasePath();
                videoBackground.style.backgroundImage = `url('${basePath}assets/media/images/dark_mode.jpg')`;
                videoBackground.style.backgroundSize = 'cover';
                videoBackground.style.backgroundPosition = 'center center';
                videoBackground.style.backgroundRepeat = 'no-repeat';
                videoBackground.style.backgroundAttachment = 'fixed';
                videoBackground.style.position = 'fixed';
                videoBackground.style.top = '0';
                videoBackground.style.left = '0';
                videoBackground.style.width = '100vw';
                videoBackground.style.height = '100vh';
                videoBackground.style.zIndex = '-1';
                videoBackground.style.backgroundColor = '#1a1a2e';
                videoBackground.style.setProperty('--bg-overlay-current', 'rgba(0, 0, 0, 0.3)');
                console.log('Dark mode background applied');
            } else {
                console.warn('Background image element not found');
            }
        }
        
        this.currentTheme = theme;
        console.log('Theme application completed. Current theme:', this.currentTheme);

        document.dispatchEvent(new CustomEvent('themechange', {
            detail: { theme: this.currentTheme }
        }));
    }

    saveTheme() {
        localStorage.setItem('theme', this.currentTheme);
    }

    animateToggle() {
        const themeToggle = document.getElementById('themeToggle');
        const themeIcon = document.getElementById('themeIcon');

        if (themeToggle) {
            // Add active class for CSS animations
            themeToggle.classList.add('theme-toggle-active');

            // Animate icon with smooth rotation
            if (themeIcon) {
                themeIcon.style.animation = 'themeIconRotate 0.4s ease';
                setTimeout(() => {
                    themeIcon.style.animation = '';
                }, 400);
            }

            // Remove active class after animation
            setTimeout(() => {
                themeToggle.classList.remove('theme-toggle-active');
            }, 600);
        }
    }

    // Auto-detect base path for assets based on current location
    getBasePath() {
        const currentPath = window.location.pathname;
        
        // If we're in escalas subfolder, use ../
        if (currentPath.includes('/escalas/') || currentPath.includes('\\escalas\\')) {
            return '../';
        }
        
        // If we're in public subfolder, use ../
        if (currentPath.includes('/public/') || currentPath.includes('\\public\\')) {
            return '../';
        }
        
        // If we're in hcpe_demo subfolder, use ../
        if (currentPath.includes('/hcpe_demo/') || currentPath.includes('\\hcpe_demo\\')) {
            return '../';
        }
        
        // If we're in any other subfolder, use ../
        if (currentPath.includes('/self-main/') || currentPath.includes('\\self-main\\')) {
            return '../';
        }
        
        // If we're in root folder, use relative path
        return '';
    }

    // Public API methods
    getCurrentTheme() {
        return this.currentTheme;
    }

    isDarkTheme() {
        return this.currentTheme === 'dark';
    }

    setTheme(theme) {
        if (theme === 'dark' || theme === 'light') {
            this.applyTheme(theme);
            this.saveTheme();
        }
    }
}

// Add smooth transition styles
const themeStyles = document.createElement('style');
themeStyles.textContent = `
    * {
        transition: background-color 0.3s ease, color 0.3s ease, border-color 0.3s ease !important;
    }

    .theme-transition {
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
    }

    .theme-toggle-ripple {
        position: relative;
        overflow: hidden;
    }

    .theme-toggle-ripple::after {
        content: '';
        position: absolute;
        top: 50%;
        left: 50%;
        width: 0;
        height: 0;
        background: radial-gradient(circle, rgba(255, 255, 255, 0.3) 0%, transparent 70%);
        border-radius: 50%;
        transform: translate(-50%, -50%);
        transition: width 0.4s ease, height 0.4s ease;
        pointer-events: none;
    }

    .theme-toggle-ripple:active::after {
        width: 100px;
        height: 100px;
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

// Export to global scope for external access
window.ThemeManager = ThemeManager;