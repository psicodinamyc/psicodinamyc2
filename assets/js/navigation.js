/**
 * Navigation & Interaction Manager
 * --------------------------------
 * Centraliza el comportamiento compartido entre páginas (navegación, animaciones y
 * utilidades de scroll) e incorpora las funciones específicas del CV que vivían en
 * `cv.js`. Todo está documentado para que puedas reutilizar o ampliar cada bloque.
 */
class NavigationManager {
    constructor() {
        // === Referencias DOM reutilizadas ===
        this.scrollToTopBtn = document.getElementById('scrollToTop');
        this.scrollProgress = document.getElementById('scroll-progress');
        this.cvNavItems = Array.from(document.querySelectorAll('.cv-nav-item'));

        // === Estado interno ===
        this.scrollCallbacks = [];
        this.scrollTicking = false;
        this.sectionHighlightTimers = new Map();

        // Secciones del CV (con fallback automático por si no existe la barra dedicada)
        this.cvSections = this.collectCvSections();

        // Vinculamos el contexto `this` para los listeners compartidos
        this.handleScroll = this.handleScroll.bind(this);

        this.init();
    }

    // === Punto de entrada principal ===
    init() {
        this.setupNavigation();
        this.setupScrollEffects();
        this.setupAnimations();
        this.setupSmoothScrolling();
        this.setupFormEnhancements();

        // Nuevas capacidades unificadas del CV
        this.setupScrollUtilities();
        this.setupCvNavigation();
        this.initCvCardAnimations();
        this.initCvKeyboardShortcuts();
        this.setupMobileNavigation();

        this.attachScrollListeners();
    }

    // --- Utilidades base ---
    setupNavigation() {
        // Antiguo resaltado automático del menú principal (se deja comentado a modo de guía)
        /*
        const currentPath = window.location.pathname;
        const navLinks = document.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            if (link.getAttribute('href') === currentPath.split('/').pop()) {
                link.classList.add('active');
            }
        });
        */
    }

    setupScrollEffects() {
        const navbar = document.querySelector('.navbar');
        if (navbar) {
            window.addEventListener('scroll', () => {
                navbar.classList.toggle('scrolled', window.scrollY > 100);
            });
        }

        const topbar = document.querySelector('.topbar');
        if (topbar) {
            window.addEventListener('scroll', () => {
                topbar.classList.toggle('scrolled', window.scrollY > 50);
            });
        }
    }

    setupAnimations() {
        // WOW.js sigue disponible para elementos con clases Animate.css
        if (typeof WOW !== 'undefined') {
            new WOW({
                boxClass: 'animate__animated',
                animateClass: 'animate__animated',
                offset: 0,
                mobile: true,
                live: true
            }).init();
            console.info('WOW.js animations initialized');
        }

        this.setupIntersectionObserver();
    }

    setupIntersectionObserver() {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('fade-in-visible');
                }
            });
        }, observerOptions);

        document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));
    }

    setupSmoothScrolling() {
        // Scroll suave con soporte para offsets personalizados (ideal para headers fijos)
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (event) => {
                const href = anchor.getAttribute('href');
                if (!href || href === '#') {
                    return;
                }

                const target = document.querySelector(href);
                if (!target) {
                    return;
                }

                event.preventDefault();

                const offset = this.getScrollOffset(anchor);
                const targetTop = target.getBoundingClientRect().top + window.pageYOffset;

                window.scrollTo({
                    top: targetTop - offset,
                    behavior: 'smooth'
                });

                // Feedback visual para los anchors marcados (ej.: elementos del CV)
                if (anchor.classList.contains('cv-nav-item') || anchor.dataset.highlight === 'section') {
                    this.highlightSection(target);
                }
            });
        });
    }

    setupFormEnhancements() {
        document.querySelectorAll('form').forEach(form => {
            form.addEventListener('submit', () => {
                const submitBtn = form.querySelector('button[type="submit"], input[type="submit"]');
                if (submitBtn && !submitBtn.disabled) {
                    this.addLoadingState(submitBtn);
                }
            });
        });

        document.querySelectorAll('.form-control').forEach(input => {
            input.addEventListener('focus', () => input.parentElement?.classList.add('focused'));
            input.addEventListener('blur', () => input.parentElement?.classList.remove('focused'));
        });
    }

    addLoadingState(button) {
        const originalText = button.innerHTML;
        const loadingText = button.dataset.loading || 'Cargando...';

        button.innerHTML = `<i class="fas fa-spinner fa-spin me-2"></i>${loadingText}`;
        button.disabled = true;

        // Fallback de restauración a los 3 segundos en caso de que el submit sea bloqueado
        setTimeout(() => {
            if (button.disabled) {
                button.innerHTML = originalText;
                button.disabled = false;
            }
        }, 3000);
    }

    showLoading(element, text = 'Cargando...') {
        if (element) {
            element.innerHTML = `<i class="fas fa-spinner fa-spin me-2"></i>${text}`;
            element.disabled = true;
        }
    }

    hideLoading(element, originalText) {
        if (element) {
            element.innerHTML = originalText;
            element.disabled = false;
        }
    }

    // --- Integración de utilidades del CV (antiguo cv.js) ---
    setupScrollUtilities() {
        if (!this.scrollToTopBtn && !this.scrollProgress) {
            return;
        }

        const updateScrollMetrics = () => {
            const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
            const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;

            if (this.scrollToTopBtn) {
                this.scrollToTopBtn.classList.toggle('show', scrollTop > 300);
            }

            if (this.scrollProgress && docHeight > 0) {
                const scrolled = (scrollTop / docHeight) * 100;
                this.scrollProgress.style.width = `${scrolled}%`;
            }
        };

        this.registerScrollCallback(updateScrollMetrics);
        updateScrollMetrics();

        if (this.scrollToTopBtn) {
            this.scrollToTopBtn.addEventListener('click', () => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            });
        }
    }

    setupCvNavigation() {
        if (!this.cvNavItems.length || !this.cvSections.length) {
            return;
        }

        const updateActiveState = () => {
            const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
            const offset = this.estimateCvScrollOffset();

            let activeSectionId = this.cvSections[0]?.id ?? null;

            this.cvSections.forEach(section => {
                const sectionTop = section.offsetTop - offset - 20;
                const sectionBottom = sectionTop + section.offsetHeight;

                if (scrollTop >= sectionTop && scrollTop < sectionBottom) {
                    activeSectionId = section.id;
                }
            });

            this.cvNavItems.forEach(item => {
                const targetId = item.getAttribute('href')?.replace('#', '');
                item.classList.toggle('active', Boolean(activeSectionId && targetId === activeSectionId));
            });
        };

        this.registerScrollCallback(updateActiveState);
        updateActiveState();
    }

    initCvCardAnimations() {
        const cards = document.querySelectorAll('.cv-hero-section .glass-card, .cv-hero-section .glass-card-enhanced, .cv-section .glass-card');
        if (!cards.length || typeof IntersectionObserver === 'undefined') {
            return;
        }

        const cardObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('cv-card-visible');
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.15,
            rootMargin: '0px 0px -40px 0px'
        });

        cards.forEach(card => {
            card.classList.add('cv-card-hidden');
            cardObserver.observe(card);
        });
    }

    initCvKeyboardShortcuts() {
        if (!this.cvSections.length) {
            return;
        }

        document.addEventListener('keydown', (event) => {
            if (!event.ctrlKey) {
                return;
            }

            switch (event.key) {
                case 'ArrowDown':
                    event.preventDefault();
                    this.navigateToSection(1);
                    break;
                case 'ArrowUp':
                    event.preventDefault();
                    this.navigateToSection(-1);
                    break;
                case 'Home':
                    event.preventDefault();
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                    break;
                case 'End':
                    event.preventDefault();
                    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
                    break;
                default:
                    break;
            }
        });
    }

    navigateToSection(direction) {
        const offset = this.estimateCvScrollOffset();
        const currentScroll = window.pageYOffset;

        let targetSection = null;

        if (direction > 0) {
            targetSection = this.cvSections.find(section => section.offsetTop > currentScroll + offset + 10);
        } else {
            for (let i = this.cvSections.length - 1; i >= 0; i--) {
                if (this.cvSections[i].offsetTop < currentScroll - 10) {
                    targetSection = this.cvSections[i];
                    break;
                }
            }
        }

        if (targetSection) {
            window.scrollTo({
                top: targetSection.offsetTop - offset,
                behavior: 'smooth'
            });
            this.highlightSection(targetSection);
        }
    }

    // --- Infraestructura de listeners de scroll ---
    attachScrollListeners() {
        if (!this.scrollCallbacks.length) {
            return;
        }

        window.addEventListener('scroll', this.handleScroll);
        window.addEventListener('resize', this.handleScroll);

        // Ejecutamos una primera pasada para dejar todo sincronizado
        this.handleScroll();
    }

    handleScroll() {
        if (this.scrollTicking) {
            return;
        }

        this.scrollTicking = true;
        requestAnimationFrame(() => {
            this.scrollCallbacks.forEach(callback => callback());
            this.scrollTicking = false;
        });
    }

    registerScrollCallback(callback) {
        if (typeof callback === 'function') {
            this.scrollCallbacks.push(callback);
        }
    }

    // --- Helpers reutilizables ---
    collectCvSections() {
        const sectionMap = new Map();

        // Si existe barra dedicada usamos sus destinos como referencia primaria
        this.cvNavItems.forEach(item => {
            const targetId = item.getAttribute('href')?.replace('#', '');
            if (targetId) {
                const target = document.getElementById(targetId);
                if (target) {
                    sectionMap.set(targetId, target);
                }
            }
        });

        // Fallback: todas las secciones del CV presentes en el DOM
        if (!sectionMap.size) {
            document.querySelectorAll('#cv-hero, section.cv-section[id]').forEach(section => {
                if (section.id) {
                    sectionMap.set(section.id, section);
                }
            });
        }

        return Array.from(sectionMap.values());
    }

    getScrollOffset(anchor) {
        if (anchor?.dataset?.scrollOffset) {
            return parseInt(anchor.dataset.scrollOffset, 10) || 0;
        }

        if (anchor?.classList?.contains('cv-nav-item')) {
            return this.estimateCvScrollOffset();
        }

        const stickyTarget = document.querySelector(anchor?.dataset?.stickyTarget || '.top-navigation-bar');
        if (stickyTarget) {
            const styles = window.getComputedStyle(stickyTarget);
            if (['sticky', 'fixed'].includes(styles.position)) {
                return stickyTarget.offsetHeight + 16;
            }
        }

        return 0;
    }

    estimateCvScrollOffset() {
        const header = document.querySelector('.header');
        if (!header) {
            return 140; // offset seguro por defecto
        }

        const styles = window.getComputedStyle(header);
        const isSticky = ['sticky', 'fixed'].includes(styles.position);
        return isSticky ? header.offsetHeight + 40 : header.offsetHeight + 20;
    }

    highlightSection(section) {
        if (!section || !section.id) {
            return;
        }

        const existingTimeout = this.sectionHighlightTimers.get(section.id);
        if (existingTimeout) {
            clearTimeout(existingTimeout);
        }

        section.classList.add('cv-section-highlight');

        const timeoutId = window.setTimeout(() => {
            section.classList.remove('cv-section-highlight');
            this.sectionHighlightTimers.delete(section.id);
        }, 1800);

        this.sectionHighlightTimers.set(section.id, timeoutId);
    }

    // --- Mobile Navigation Enhancements ---
    setupMobileNavigation() {
        const mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
        const mobileNav = document.querySelector('.mobile-nav');
        const mobileNavOverlay = document.querySelector('.mobile-nav-overlay');
        const mobileNavClose = document.querySelector('.mobile-nav-close');

        if (!mobileMenuToggle || !mobileNav || !mobileNavOverlay) {
            return;
        }

        // Toggle mobile menu
        const toggleMobileMenu = () => {
            const isOpen = mobileNav.classList.contains('open');

            if (isOpen) {
                // Close menu
                mobileNav.classList.remove('open');
                mobileNavOverlay.classList.remove('active');
                document.body.style.overflow = '';
                mobileMenuToggle.setAttribute('aria-expanded', 'false');

                // Update toggle icon
                const icon = mobileMenuToggle.querySelector('i');
                if (icon) {
                    icon.className = 'fas fa-bars';
                }
            } else {
                // Open menu
                mobileNav.classList.add('open');
                mobileNavOverlay.classList.add('active');
                document.body.style.overflow = 'hidden';
                mobileMenuToggle.setAttribute('aria-expanded', 'true');

                // Update toggle icon
                const icon = mobileMenuToggle.querySelector('i');
                if (icon) {
                    icon.className = 'fas fa-times';
                }
            }
        };

        // Event listeners
        mobileMenuToggle.addEventListener('click', toggleMobileMenu);

        if (mobileNavClose) {
            mobileNavClose.addEventListener('click', toggleMobileMenu);
        }

        mobileNavOverlay.addEventListener('click', toggleMobileMenu);

        // Close menu when clicking on a nav link
        const navLinks = mobileNav.querySelectorAll('.mobile-nav-menu a');
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                toggleMobileMenu();
            });
        });

        // Close menu on escape key
        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && mobileNav.classList.contains('open')) {
                toggleMobileMenu();
                mobileMenuToggle.focus();
            }
        });

        // Initialize ARIA attributes
        mobileMenuToggle.setAttribute('aria-expanded', 'false');
        mobileMenuToggle.setAttribute('aria-label', 'Toggle mobile menu');
        mobileMenuToggle.setAttribute('aria-controls', 'mobile-nav');

        if (mobileNavClose) {
            mobileNavClose.setAttribute('aria-label', 'Close mobile menu');
        }

        mobileNav.setAttribute('id', 'mobile-nav');
        mobileNav.setAttribute('role', 'navigation');
        mobileNav.setAttribute('aria-label', 'Mobile navigation menu');
    }
}

// Estilos auxiliares inyectados vía JS para mantener el archivo auto-contenido
const navigationStyles = document.createElement('style');
navigationStyles.textContent = `
    /* Fade-in genérico reaprovechado en varias páginas */
    .fade-in {
        opacity: 0;
        transform: translateY(20px);
        transition: opacity 0.6s ease, transform 0.6s ease;
    }

    .fade-in-visible {
        opacity: 1;
        transform: translateY(0);
    }

    /* Estados de scroll para barras superiores */
    .topbar.scrolled {
        backdrop-filter: blur(10px);
        background: rgba(0, 0, 0, 0.8);
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    }

    .navbar.scrolled {
        backdrop-filter: blur(15px);
        box-shadow: 0 2px 20px rgba(0, 0, 0, 0.3);
    }

    /* Microinteracciones para formularios */
    .form-control:focus {
        box-shadow: 0 0 0 0.25rem rgba(13, 110, 253, 0.25);
        transform: translateY(-1px);
    }

    .focused {
        transform: scale(1.02);
        transition: transform 0.2s ease;
    }

    @keyframes pulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.5; }
    }

    .loading {
        animation: pulse 1.5s ease-in-out infinite;
    }

    /* Feedback visual reaprovechado del antiguo cv.js */
    .cv-section-highlight {
        box-shadow: 0 0 0 3px rgba(13, 110, 253, 0.35);
        transition: box-shadow 0.3s ease, transform 0.3s ease;
    }

    .cv-card-hidden {
        opacity: 0;
        transform: translateY(24px);
        transition: opacity 0.6s ease, transform 0.6s ease;
        will-change: opacity, transform;
    }

    .cv-card-visible {
        opacity: 1;
        transform: translateY(0);
    }

    /* Estilos para la navegación móvil */
    .mobile-menu-toggle {
        display: none;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        width: 44px;
        height: 44px;
        background: transparent;
        border: 1px solid var(--surface-border);
        border-radius: 50%;
        cursor: pointer;
        position: relative;
        z-index: 1060;
        transition: transform 0.3s ease, box-shadow 0.3s ease, background 0.3s ease;
    }

    .mobile-menu-toggle::after {
        content: '';
        position: absolute;
        inset: 0;
        background: linear-gradient(120deg, transparent, rgba(255, 255, 255, 0.14), transparent);
        opacity: 0;
        transition: opacity 0.4s ease;
        border-radius: inherit;
    }

    .mobile-menu-toggle:hover {
        transform: translateY(-2px);
        box-shadow: 0 10px 22px rgba(0, 0, 0, 0.25);
    }

    .mobile-menu-toggle:hover::after {
        opacity: 1;
    }

    .mobile-menu-toggle i {
        font-size: 1.25rem;
        color: var(--text-strong);
        transition: color 0.3s ease;
        z-index: 1;
        position: relative;
    }

    @media (max-width: 991.98px) {
        .mobile-menu-toggle {
            display: grid;
        }
    }
`;
document.head.appendChild(navigationStyles);

document.addEventListener('DOMContentLoaded', () => {
    new NavigationManager();
});