// HCPE Login System - Authentication and Form Management
// Handles login/register functionality for HCPE demo system

class HCPELoginSystem {
    constructor() {
        console.log('HCPELoginSystem constructor called');
        this.DEMO_CREDENTIALS = {
            username: 'hcpe',
            password: '123456'
        };
        this.init();
    }

    init() {
        console.log('HCPELoginSystem init called');
        this.addStyles();
        this.setupEventListeners();
        this.checkExistingLogin();
        console.log('HCPELoginSystem initialized successfully');
    }

    // Demo credentials
    getDemoCredentials() {
        return this.DEMO_CREDENTIALS;
    }

    // Toggle password visibility functions
    toggleLoginPassword() {
        const passwordInput = document.getElementById('loginPassword');
        const passwordIcon = document.getElementById('loginPasswordIcon');
        
        if (passwordInput && passwordIcon) {
            if (passwordInput.type === 'password') {
                passwordInput.type = 'text';
                passwordIcon.classList.remove('fa-eye');
                passwordIcon.classList.add('fa-eye-slash');
            } else {
                passwordInput.type = 'password';
                passwordIcon.classList.remove('fa-eye-slash');
                passwordIcon.classList.add('fa-eye');
            }
        }
    }

    toggleRegisterPassword() {
        const passwordInput = document.getElementById('registerPassword');
        const passwordIcon = document.getElementById('registerPasswordIcon');
        
        if (passwordInput && passwordIcon) {
            if (passwordInput.type === 'password') {
                passwordInput.type = 'text';
                passwordIcon.classList.remove('fa-eye');
                passwordIcon.classList.add('fa-eye-slash');
            } else {
                passwordInput.type = 'password';
                passwordIcon.classList.remove('fa-eye-slash');
                passwordIcon.classList.add('fa-eye');
            }
        }
    }

    toggleConfirmPassword() {
        const passwordInput = document.getElementById('confirmPassword');
        const passwordIcon = document.getElementById('confirmPasswordIcon');
        
        if (passwordInput && passwordIcon) {
            if (passwordInput.type === 'password') {
                passwordInput.type = 'text';
                passwordIcon.classList.remove('fa-eye');
                passwordIcon.classList.add('fa-eye-slash');
            } else {
                passwordInput.type = 'password';
                passwordIcon.classList.remove('fa-eye-slash');
                passwordIcon.classList.add('fa-eye');
            }
        }
    }

    // Switch between login and register forms
    switchMode() {
        const loginForm = document.getElementById('loginForm');
        const registerForm = document.getElementById('registerForm');
        const formTitle = document.getElementById('formTitle');
        const formSubtitle = document.getElementById('formSubtitle');
        const switchText = document.getElementById('switchText');
        const switchLink = document.getElementById('switchLink');
        
        if (loginForm && registerForm) {
            if (loginForm.style.display === 'none') {
                // Switch to login mode
                loginForm.style.display = 'block';
                registerForm.style.display = 'none';
                if (formTitle) formTitle.textContent = 'Historia Clínica Psiquiátrica Electrónica';
                if (formSubtitle) formSubtitle.textContent = 'Sistema de demostración - Inicia sesión';
                if (switchText) switchText.textContent = '¿No tienes cuenta?';
                if (switchLink) switchLink.textContent = 'Regístrate aquí';
            } else {
                // Switch to register mode
                loginForm.style.display = 'none';
                registerForm.style.display = 'block';
                if (formTitle) formTitle.textContent = 'Registro en el Sistema HCPE';
                if (formSubtitle) formSubtitle.textContent = 'Crea tu cuenta de demostración';
                if (switchText) switchText.textContent = '¿Ya tienes cuenta?';
                if (switchLink) switchLink.textContent = 'Inicia sesión aquí';
            }
            
            // Clear any error messages
            const loginError = document.getElementById('loginErrorMessage');
            const registerError = document.getElementById('registerErrorMessage');
            if (loginError) loginError.classList.add('d-none');
            if (registerError) registerError.classList.add('d-none');
        }
    }

    // Go back function for dashboard
    goBack() {
        // Clear session and return to login
        sessionStorage.removeItem('hcpe_logged_in');
        sessionStorage.removeItem('hcpe_user');
        
        const dashboardContainer = document.getElementById('dashboardContainer');
        const authContainer = document.getElementById('authContainer');
        
        if (dashboardContainer) dashboardContainer.style.display = 'none';
        if (authContainer) authContainer.style.display = 'block';
    }

    setupEventListeners() {
        console.log('Setting up event listeners');
        // Login form validation and submission
        const loginForm = document.getElementById('loginForm');
        console.log('Login form found:', loginForm);
        if (loginForm) {
            console.log('Adding submit listener to login form');
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                
                const username = document.getElementById('loginUsername')?.value.trim();
                const password = document.getElementById('loginPassword')?.value;
                const errorMessage = document.getElementById('loginErrorMessage');
                
                console.log('Login attempt:', { username, password });
                
                // Clear previous error
                if (errorMessage) errorMessage.classList.add('d-none');
                
                // Validate form
                if (!loginForm.checkValidity()) {
                    e.stopPropagation();
                    loginForm.classList.add('was-validated');
                    return;
                }
                
                // Check credentials - using direct values
                if (username === 'hcpe' && password === '123456') {
                    // Success - show loading and redirect
                    const submitBtn = loginForm.querySelector('button[type="submit"]');
                    const originalText = submitBtn?.innerHTML;
                    
                    if (submitBtn) {
                        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Ingresando...';
                        submitBtn.disabled = true;
                    }
                    
                    // Store login state (optional)
                    sessionStorage.setItem('hcpe_logged_in', 'true');
                    sessionStorage.setItem('hcpe_user', username);
                    
                    // Redirect after a short delay for UX
                    setTimeout(() => {
                        window.location.href = 'hcpe_demo.html';
                    }, 1500);
                    
                } else {
                    // Show error message
                    if (errorMessage) {
                        errorMessage.textContent = 'Usuario o contraseña incorrectos. Intente con: usuario "hcpe" y contraseña "123456"';
                        errorMessage.classList.remove('d-none');
                    }
                    
                    // Add shake animation to form
                    const authContainer = document.getElementById('authContainer');
                    if (authContainer) {
                        authContainer.style.animation = 'shake 0.5s';
                        setTimeout(() => {
                            authContainer.style.animation = '';
                        }, 500);
                    }
                }
                
                loginForm.classList.add('was-validated');
            });
        }

        // Register form validation (demo functionality)
        const registerForm = document.getElementById('registerForm');
        if (registerForm) {
            registerForm.addEventListener('submit', (e) => {
                e.preventDefault();
                
                const password = document.getElementById('registerPassword')?.value;
                const confirmPassword = document.getElementById('confirmPassword')?.value;
                const errorMessage = document.getElementById('registerErrorMessage');
                
                // Clear previous error
                if (errorMessage) errorMessage.classList.add('d-none');
                
                // Check if passwords match
                const confirmField = document.getElementById('confirmPassword');
                if (confirmField) {
                    if (password !== confirmPassword) {
                        confirmField.setCustomValidity('Las contraseñas no coinciden');
                    } else {
                        confirmField.setCustomValidity('');
                    }
                }
                
                // Validate form
                if (!registerForm.checkValidity()) {
                    e.stopPropagation();
                    registerForm.classList.add('was-validated');
                    return;
                }
                
                // Demo registration success
                const submitBtn = registerForm.querySelector('button[type="submit"]');
                const originalText = submitBtn?.innerHTML;
                
                if (submitBtn) {
                    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Registrando...';
                    submitBtn.disabled = true;
                }
                
                setTimeout(() => {
                    alert('Registro exitoso (Demo)\\nAhora puedes ingresar con:\\nUsuario: hcpe\\nContraseña: 123456');
                    
                    // Switch to login form using global function
                    switchMode();
                    
                    // Reset button
                    if (submitBtn) {
                        submitBtn.innerHTML = originalText;
                        submitBtn.disabled = false;
                    }
                    
                    // Reset form
                    registerForm.reset();
                    registerForm.classList.remove('was-validated');
                }, 2000);
            });
        }
    }

    addStyles() {
        // Add shake animation CSS and form validation styles
        const style = document.createElement('style');
        style.textContent = `
            @keyframes shake {
                0%, 100% { transform: translateX(0); }
                10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
                20%, 40%, 60%, 80% { transform: translateX(5px); }
            }
            
            .was-validated .form-control:invalid {
                border-color: #dc3545;
                background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12' width='12' height='12' fill='none' stroke='%23dc3545'%3e%3ccircle cx='6' cy='6' r='4.5'/%3e%3cpath d='M5.8 3.6h.4L6 6.5z'/%3e%3ccircle cx='6' cy='8.2' r='.6' fill='%23dc3545' stroke='none'/%3e%3c/svg%3e");
                background-repeat: no-repeat;
                background-position: right calc(0.375em + 0.1875rem) center;
                background-size: calc(0.75em + 0.375rem) calc(0.75em + 0.375rem);
            }
            
            .was-validated .form-control:valid {
                border-color: #198754;
                background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 8'%3e%3cpath fill='%23198754' d='M2.3 6.73.6 4.53c-.4-1.04.46-1.4 1.1-.8l1.1 1.4 3.4-3.8c.6-.63 1.6-.27 1.2.7l-4 4.6c-.43.5-.8.4-1.1.1z'/%3e%3c/svg%3e");
                background-repeat: no-repeat;
                background-position: right calc(0.375em + 0.1875rem) center;
                background-size: calc(0.75em + 0.375rem) calc(0.75em + 0.375rem);
            }
        `;
        document.head.appendChild(style);
    }

    checkExistingLogin() {
        // Initialize - check if already logged in (optional)
        const isLoggedIn = sessionStorage.getItem('hcpe_logged_in');
        if (isLoggedIn === 'true') {
            // Optionally redirect if already logged in
            // window.location.href = 'hcpe_demo.html';
        }
    }
}

// Global functions for HTML onclick handlers
function toggleLoginPassword() {
    if (window.hcpeLoginSystem) {
        window.hcpeLoginSystem.toggleLoginPassword();
    }
}

function toggleRegisterPassword() {
    if (window.hcpeLoginSystem) {
        window.hcpeLoginSystem.toggleRegisterPassword();
    }
}

function toggleConfirmPassword() {
    if (window.hcpeLoginSystem) {
        window.hcpeLoginSystem.toggleConfirmPassword();
    }
}

function switchMode() {
    if (window.hcpeLoginSystem) {
        window.hcpeLoginSystem.switchMode();
    }
}

function goBack() {
    if (window.hcpeLoginSystem) {
        window.hcpeLoginSystem.goBack();
    }
}

// Initialize login system when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded, initializing HCPE login system');
    window.hcpeLoginSystem = new HCPELoginSystem();
    console.log('HCPE login system initialized:', window.hcpeLoginSystem);
});

// Export to global scope for external access
window.HCPELoginSystem = HCPELoginSystem;