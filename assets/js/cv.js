/**
 * CV.js - Funcionalidades específicas para la página del CV
 * Incluye: scroll suave, botón scroll to top, barra de progreso, navegación activa
 * @author Dr. Mauricio Villamandos - Psi.Co.Di.Na.M.& C.
 * @version 1.0.0
 * @date 2025
 */

document.addEventListener('DOMContentLoaded', function() {
    
    // ===== ELEMENTOS DOM =====
    const scrollToTopBtn = document.getElementById('scrollToTop');
    const scrollProgress = document.getElementById('scroll-progress');
    const navItems = document.querySelectorAll('.cv-nav-item');
    const sections = document.querySelectorAll('#cv-title, #profile-title, #education-title, #licenses-title, #experience-title, #skills-title, #languages-title, #certifications-title, #contact-title');
    
    // ===== SCROLL TO TOP BUTTON =====
    function updateScrollToTopButton() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        
        if (scrollTop > 300) {
            scrollToTopBtn.classList.add('show');
        } else {
            scrollToTopBtn.classList.remove('show');
        }
    }
    
    // Evento click del botón scroll to top
    if (scrollToTopBtn) {
        scrollToTopBtn.addEventListener('click', function() {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }
    
    // ===== BARRA DE PROGRESO =====
    function updateScrollProgress() {
        const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
        const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = (winScroll / height) * 100;
        
        if (scrollProgress) {
            scrollProgress.style.width = scrolled + '%';
        }
    }
    
    // ===== NAVEGACIÓN ACTIVA =====
    function updateActiveNavigation() {
        let current = '';
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        const offset = 200; // Offset para el header fijo
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop - offset;
            const sectionHeight = section.offsetHeight;
            
            if (scrollTop >= sectionTop && scrollTop < sectionTop + sectionHeight) {
                current = section.getAttribute('id');
            }
        });
        
        // Actualizar navegación activa
        navItems.forEach(item => {
            item.classList.remove('active');
            const href = item.getAttribute('href');
            if (href === '#' + current) {
                item.classList.add('active');
            }
        });
        
        // Debug: mostrar sección activa en consola
        if (current) {
            console.log('🎯 Sección activa:', current);
        }
    }
    
    // ===== SCROLL SUAVE PARA NAVEGACIÓN =====
    function initSmoothScrolling() {
        navItems.forEach(item => {
            item.addEventListener('click', function(e) {
                e.preventDefault();
                
                const targetId = this.getAttribute('href').substring(1);
                const targetElement = document.getElementById(targetId);
                
                if (targetElement) {
                    const offsetTop = targetElement.offsetTop - 200; // Offset mejorado para headers fijos
                    
                    window.scrollTo({
                        top: offsetTop,
                        behavior: 'smooth'
                    });
                    
                    // Destacar temporalmente la sección
                    highlightSection(targetElement);
                    
                    // Feedback visual
                    console.log('🚀 Navegando a:', targetId, 'Position:', offsetTop);
                }
            });
        });
    }
    
    // ===== DESTACAR SECCIÓN =====
    function highlightSection(element) {
        // Buscar la sección padre
        const section = element.closest('.cv-section, .cv-header-profile');
        
        if (section) {
            section.classList.add('highlighted');
            setTimeout(() => {
                section.classList.remove('highlighted');
            }, 2000);
        }
    }
    
    // ===== ANIMACIONES DE ENTRADA =====
    function initScrollAnimations() {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }
            });
        }, observerOptions);
        
        // Observar todas las tarjetas del CV
        const cvCards = document.querySelectorAll('.cv-section, .cv-header-profile, .education-item, .skill-item, .experience-item');
        cvCards.forEach(card => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(20px)';
            card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
            observer.observe(card);
        });
    }
    
    // ===== NAVEGACIÓN CON TECLADO =====
    function initKeyboardNavigation() {
        document.addEventListener('keydown', function(e) {
            // Flecha arriba - ir a sección anterior
            if (e.key === 'ArrowUp' && e.ctrlKey) {
                e.preventDefault();
                navigateToSection(-1);
            }
            
            // Flecha abajo - ir a sección siguiente
            if (e.key === 'ArrowDown' && e.ctrlKey) {
                e.preventDefault();
                navigateToSection(1);
            }
            
            // Inicio - ir al top
            if (e.key === 'Home' && e.ctrlKey) {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
            
            // Fin - ir al final
            if (e.key === 'End' && e.ctrlKey) {
                e.preventDefault();
                window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
            }
        });
    }
    
    function navigateToSection(direction) {
        const currentScroll = window.pageYOffset;
        let targetSection = null;
        
        if (direction === 1) { // Siguiente sección
            for (let section of sections) {
                if (section.offsetTop > currentScroll + 50) {
                    targetSection = section;
                    break;
                }
            }
        } else { // Sección anterior
            for (let i = sections.length - 1; i >= 0; i--) {
                if (sections[i].offsetTop < currentScroll - 50) {
                    targetSection = sections[i];
                    break;
                }
            }
        }
        
        if (targetSection) {
            window.scrollTo({
                top: targetSection.offsetTop - 100,
                behavior: 'smooth'
            });
        }
    }
    
    // ===== MEJORA DE RENDIMIENTO =====
    let ticking = false;
    
    function requestTick() {
        if (!ticking) {
            requestAnimationFrame(() => {
                updateScrollToTopButton();
                updateScrollProgress();
                updateActiveNavigation();
                ticking = false;
            });
            ticking = true;
        }
    }
    
    // ===== EVENT LISTENERS =====
    window.addEventListener('scroll', requestTick);
    window.addEventListener('resize', () => {
        requestTick();
    });
    
    // ===== INICIALIZACIÓN =====
    initSmoothScrolling();
    initScrollAnimations();
    initKeyboardNavigation();
    
    // Ejecutar funciones iniciales
    updateScrollToTopButton();
    updateScrollProgress();
    updateActiveNavigation();
    
    // ===== FEEDBACK VISUAL =====
    console.log('🎯 CV.js loaded successfully');
    console.log('📋 Funcionalidades disponibles:');
    console.log('  • Navegación suave entre secciones');
    console.log('  • Botón scroll to top');
    console.log('  • Barra de progreso de lectura');
    console.log('  • Navegación activa automática');
    console.log('  • Atajos de teclado (Ctrl + ↑/↓, Ctrl + Home/End)');
    console.log('  • Animaciones de entrada con Intersection Observer');
    
    // ===== GESTIÓN DE ERRORES =====
    window.addEventListener('error', function(e) {
        console.warn('❌ Error en CV.js:', e.message);
    });
});

/**
 * Funciones utilitarias para el CV
 */

// Función para imprimir CV (opcional)
function printCV() {
    // Ocultar elementos no necesarios para impresión
    const elementsToHide = [
        '.scroll-to-top',
        '.scroll-progress',
        '.cv-navigation-bar'
    ];
    
    elementsToHide.forEach(selector => {
        const elements = document.querySelectorAll(selector);
        elements.forEach(el => el.style.display = 'none');
    });
    
    window.print();
    
    // Restaurar elementos después de imprimir
    setTimeout(() => {
        elementsToHide.forEach(selector => {
            const elements = document.querySelectorAll(selector);
            elements.forEach(el => el.style.display = '');
        });
    }, 1000);
}

// Función para compartir CV (opcional)
function shareCV() {
    if (navigator.share) {
        navigator.share({
            title: 'CV - Dr. Mauricio Villamandos',
            text: 'Especialista en Psiquiatría - Psi.Co.Di.Na.M.& C.',
            url: window.location.href
        });
    } else {
        // Fallback: copiar URL al clipboard
        navigator.clipboard.writeText(window.location.href).then(() => {
            alert('URL copiada al portapapeles');
        });
    }
}

// Exportar funciones si se necesitan en otros scripts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { printCV, shareCV };
}