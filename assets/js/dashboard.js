// Dashboard Main JavaScript
class Dashboard {
    constructor() {
        this.init();
    }

    init() {
        this.updateCurrentTime();
        this.loadBuddhistQuotesCount();
        this.setupEventListeners();
        this.animateCards();
        
        // Update time every second
        setInterval(() => {
            this.updateCurrentTime();
        }, 1000);
        
        // Update Buddhist quotes count when localStorage changes
        window.addEventListener('storage', (e) => {
            if (e.key === 'buddhistQuotes') {
                this.loadBuddhistQuotesCount();
            }
        });
    }

    updateCurrentTime() {
        const now = new Date();
        const timeString = now.toLocaleTimeString('es-ES', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
        
        const timeElement = document.getElementById('current-time');
        if (timeElement) {
            timeElement.textContent = timeString;
        }
    }

    loadBuddhistQuotesCount() {
        try {
            const quotes = JSON.parse(localStorage.getItem('buddhistQuotes')) || [];
            const countElement = document.getElementById('quotes-count');
            if (countElement) {
                countElement.textContent = quotes.length;
            }
        } catch (error) {
            console.error('Error loading Buddhist quotes count:', error);
            const countElement = document.getElementById('quotes-count');
            if (countElement) {
                countElement.textContent = '0';
            }
        }
    }

    setupEventListeners() {
        // Card hover effects
        document.querySelectorAll('.dashboard-card').forEach(card => {
            card.addEventListener('mouseenter', () => {
                card.style.transform = 'translateY(-10px) scale(1.02)';
            });
            
            card.addEventListener('mouseleave', () => {
                card.style.transform = 'translateY(0) scale(1)';
            });
        });

        // Button click effects
        document.querySelectorAll('.btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                // Create ripple effect
                const ripple = document.createElement('span');
                const rect = btn.getBoundingClientRect();
                const size = Math.max(rect.height, rect.width);
                const x = e.clientX - rect.left - size / 2;
                const y = e.clientY - rect.top - size / 2;
                
                ripple.style.cssText = `
                    width: ${size}px;
                    height: ${size}px;
                    left: ${x}px;
                    top: ${y}px;
                    position: absolute;
                    border-radius: 50%;
                    background: rgba(255, 255, 255, 0.6);
                    transform: scale(0);
                    animation: ripple 0.6s ease-out;
                    pointer-events: none;
                `;
                
                btn.style.position = 'relative';
                btn.style.overflow = 'hidden';
                btn.appendChild(ripple);
                
                setTimeout(() => {
                    if (ripple.parentNode) {
                        ripple.parentNode.removeChild(ripple);
                    }
                }, 600);
            });
        });
    }

    animateCards() {
        // Animate cards on scroll if they come into view
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }
            });
        }, {
            threshold: 0.1
        });

        document.querySelectorAll('.dashboard-card, .stats-overview').forEach(card => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(30px)';
            card.style.transition = 'all 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
            observer.observe(card);
        });
    }

    showNotification(message, type = 'success') {
        const notification = document.createElement('div');
        notification.className = `alert alert-${type} position-fixed`;
        notification.style.cssText = `
            top: 20px;
            right: 20px;
            z-index: 9999;
            max-width: 300px;
            border-radius: 15px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
            animation: slideInRight 0.3s ease;
        `;
        
        const icon = type === 'success' ? 'check-circle' : 'exclamation-triangle';
        notification.innerHTML = `
            <i class="bi bi-${icon}"></i>
            ${message}
        `;

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }

    // Utility method to format numbers
    formatNumber(num) {
        return new Intl.NumberFormat('es-ES').format(num);
    }

    // Method to check system health
    checkSystemHealth() {
        // Basic checks
        const checks = {
            localStorage: this.checkLocalStorage(),
            styles: this.checkStyles(),
            scripts: this.checkScripts()
        };

        const allHealthy = Object.values(checks).every(check => check);
        
        if (allHealthy) {
            this.showNotification('Sistema funcionando correctamente', 'success');
        } else {
            this.showNotification('Se detectaron algunos problemas del sistema', 'warning');
        }

        return checks;
    }

    checkLocalStorage() {
        try {
            localStorage.setItem('test', 'test');
            localStorage.removeItem('test');
            return true;
        } catch (e) {
            return false;
        }
    }

    checkStyles() {
        const stylesheets = document.styleSheets;
        return stylesheets.length > 0;
    }

    checkScripts() {
        return typeof document !== 'undefined' && typeof window !== 'undefined';
    }
}

// CSS for animations
const style = document.createElement('style');
style.textContent = `
    @keyframes ripple {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
    
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Initialize dashboard when DOM is ready
let dashboard;
document.addEventListener('DOMContentLoaded', () => {
    dashboard = new Dashboard();
    
    // Add welcome message
    setTimeout(() => {
        dashboard.showNotification('¡Bienvenido al Dashboard Principal!', 'success');
    }, 1000);
});

// Export to global scope for external access
window.dashboard = dashboard;
