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
        this.lastScrollY = 0;
        this.scrollDirection = 'down';
        this.headerElement = document.querySelector('.header');
        this.headerTransform = 0;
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
        // Enhanced smooth scrolling with better performance and easing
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
                const startPosition = window.pageYOffset;
                const distance = targetTop - offset - startPosition;
                const duration = Math.min(Math.max(Math.abs(distance) / 2, 300), 1000); // Dynamic duration based on distance

                this.smoothScrollTo(targetTop - offset, duration);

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

    smoothScrollTo(targetPosition, duration = 800) {
        const startPosition = window.pageYOffset;
        const distance = targetPosition - startPosition;
        const startTime = performance.now();

        const easeInOutCubic = (t) => {
            return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        };

        const animateScroll = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const easedProgress = easeInOutCubic(progress);

            window.scrollTo(0, startPosition + distance * easedProgress);

            if (progress < 1) {
                requestAnimationFrame(animateScroll);
            }
        };

        requestAnimationFrame(animateScroll);
    }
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

    updateHeaderOnScroll(currentScrollY) {
        if (!this.headerElement) return;

        // Smooth header hide/show based on scroll direction
        const headerHeight = this.headerElement.offsetHeight;
        const scrollThreshold = 100;

        if (currentScrollY > scrollThreshold) {
            if (this.scrollDirection === 'down' && this.headerTransform === 0) {
                // Hide header smoothly
                this.headerTransform = -headerHeight;
                this.headerElement.style.transform = `translateY(${this.headerTransform}px)`;
            } else if (this.scrollDirection === 'up' && this.headerTransform !== 0) {
                // Show header smoothly
                this.headerTransform = 0;
                this.headerElement.style.transform = `translateY(${this.headerTransform}px)`;
            }
        } else {
            // Reset header position when near top
            if (this.headerTransform !== 0) {
                this.headerTransform = 0;
                this.headerElement.style.transform = `translateY(${this.headerTransform}px)`;
            }
        }

        // Add scrolled class for additional styling
        this.headerElement.classList.toggle('header-scrolled', currentScrollY > 50);
    }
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
            const currentScrollY = window.pageYOffset || document.documentElement.scrollTop;

            // Determine scroll direction
            this.scrollDirection = currentScrollY > this.lastScrollY ? 'down' : 'up';
            this.lastScrollY = currentScrollY;

            // Optimize header behavior
            this.updateHeaderOnScroll(currentScrollY);

            // Execute registered scroll callbacks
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

        // Enhanced mobile menu state management
        let isMenuOpen = false;
        let menuAnimationFrame = null;

        const toggleMobileMenu = (forceClose = false) => {
            const shouldOpen = forceClose ? false : !isMenuOpen;

            if (shouldOpen === isMenuOpen) {
                return; // No change needed
            }

            isMenuOpen = shouldOpen;

            // Cancel any ongoing animation
            if (menuAnimationFrame) {
                cancelAnimationFrame(menuAnimationFrame);
            }

            // Use requestAnimationFrame for smoother animations
            menuAnimationFrame = requestAnimationFrame(() => {
                if (isMenuOpen) {
                    // Open menu with enhanced animations
                    mobileNav.classList.add('open');
                    mobileNavOverlay.classList.add('active');
                    document.body.style.overflow = 'hidden';

                    // Prevent scroll on iOS
                    if (this.isIOS()) {
                        document.body.style.position = 'fixed';
                        document.body.style.width = '100%';
                    }

                    mobileMenuToggle.setAttribute('aria-expanded', 'true');

                    // Enhanced icon animation
                    this.animateMenuIcon(mobileMenuToggle, true);

                    // Focus management
                    mobileNav.focus();

                } else {
                    // Close menu
                    mobileNav.classList.remove('open');
                    mobileNavOverlay.classList.remove('active');
                    document.body.style.overflow = '';

                    // Restore scroll on iOS
                    if (this.isIOS()) {
                        document.body.style.position = '';
                        document.body.style.width = '';
                    }

                    mobileMenuToggle.setAttribute('aria-expanded', 'false');

                    // Enhanced icon animation
                    this.animateMenuIcon(mobileMenuToggle, false);

                    // Return focus to toggle button
                    mobileMenuToggle.focus();
                }

                // Haptic feedback simulation (visual feedback for mobile)
                this.triggerHapticFeedback();
            });
        };

        // Enhanced event listeners with passive listeners for better performance
        mobileMenuToggle.addEventListener('click', () => toggleMobileMenu(), { passive: true });

        if (mobileNavClose) {
            mobileNavClose.addEventListener('click', () => toggleMobileMenu(true), { passive: true });
        }

        mobileNavOverlay.addEventListener('click', () => toggleMobileMenu(true), { passive: true });

        // Enhanced nav links with smooth closing animation
        const navLinks = mobileNav.querySelectorAll('.mobile-nav-menu a');
        navLinks.forEach(link => {
            link.addEventListener('click', (event) => {
                // Allow default behavior for external links or same-page anchors
                const href = link.getAttribute('href');
                if (href && (href.startsWith('http') || href.startsWith('mailto:') || href.startsWith('tel:'))) {
                    return;
                }

                // For same-page navigation, close menu after a short delay
                event.preventDefault();
                setTimeout(() => toggleMobileMenu(true), 150);

                // Navigate after menu closes
                setTimeout(() => {
                    if (href && href.startsWith('#')) {
                        const target = document.querySelector(href);
                        if (target) {
                            const offset = this.getScrollOffset(link);
                            const targetTop = target.getBoundingClientRect().top + window.pageYOffset;

                            window.scrollTo({
                                top: targetTop - offset,
                                behavior: 'smooth'
                            });
                        }
                    } else if (href) {
                        window.location.href = href;
                    }
                }, 300);
            }, { passive: false });
        });

        // Enhanced keyboard navigation
        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && isMenuOpen) {
                event.preventDefault();
                toggleMobileMenu(true);
                mobileMenuToggle.focus();
            }

            // Enhanced arrow key navigation within open menu
            if (isMenuOpen && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
                event.preventDefault();
                this.navigateMenuItems(navLinks, event.key === 'ArrowDown' ? 1 : -1);
            }
        });

        // Touch gesture support for mobile
        this.setupTouchGestures(mobileNav, toggleMobileMenu);

        // Initialize ARIA attributes
        mobileMenuToggle.setAttribute('aria-expanded', 'false');
        mobileMenuToggle.setAttribute('aria-label', 'Abrir menú de navegación');
        mobileMenuToggle.setAttribute('aria-controls', 'mobile-nav');

        if (mobileNavClose) {
            mobileNavClose.setAttribute('aria-label', 'Cerrar menú de navegación');
        }

        mobileNav.setAttribute('id', 'mobile-nav');
        mobileNav.setAttribute('role', 'navigation');
        mobileNav.setAttribute('aria-label', 'Menú de navegación móvil');
        mobileNav.setAttribute('tabindex', '-1'); // Focusable for accessibility

        // Prevent body scroll when menu is open
        mobileNav.addEventListener('touchmove', (event) => {
            if (isMenuOpen) {
                event.preventDefault();
            }
        }, { passive: false });
    }

    // Helper method to detect iOS devices
    isIOS() {
        return /iPad|iPhone|iPod/.test(navigator.userAgent) ||
               (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    }

    // Enhanced menu icon animation
    animateMenuIcon(toggleButton, isOpening) {
        const icon = toggleButton.querySelector('i');
        if (!icon) return;

        // Add smooth transition
        icon.style.transition = 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.2s ease';

        if (isOpening) {
            // Animate to X
            icon.className = 'fas fa-times';
            icon.style.transform = 'rotate(180deg) scale(1.1)';
            setTimeout(() => {
                icon.style.transform = 'rotate(0deg) scale(1)';
            }, 150);
        } else {
            // Animate back to bars
            icon.style.transform = 'rotate(90deg) scale(0.9)';
            setTimeout(() => {
                icon.className = 'fas fa-bars';
                icon.style.transform = 'rotate(0deg) scale(1)';
            }, 150);
        }
    }

    // Simulate haptic feedback for mobile devices
    triggerHapticFeedback() {
        // Visual feedback (works on all devices)
        const feedback = document.createElement('div');
        feedback.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            width: 10px;
            height: 10px;
            background: rgba(74, 111, 165, 0.3);
            border-radius: 50%;
            transform: translate(-50%, -50%) scale(0);
            pointer-events: none;
            z-index: 9999;
            animation: hapticPulse 0.3s ease-out;
        `;

        const style = document.createElement('style');
        style.textContent = `
            @keyframes hapticPulse {
                0% { transform: translate(-50%, -50%) scale(0); opacity: 1; }
                50% { transform: translate(-50%, -50%) scale(1.5); opacity: 0.7; }
                100% { transform: translate(-50%, -50%) scale(0); opacity: 0; }
            }
        `;

        document.head.appendChild(style);
        document.body.appendChild(feedback);

        setTimeout(() => {
            document.body.removeChild(feedback);
            document.head.removeChild(style);
        }, 300);

        // Try to trigger actual haptic feedback if available
        if (navigator.vibrate) {
            navigator.vibrate(50);
        }
    }

    // Enhanced keyboard navigation for menu items
    navigateMenuItems(navLinks, direction) {
        const activeElement = document.activeElement;
        const currentIndex = Array.from(navLinks).findIndex(link => link === activeElement);

        let nextIndex;
        if (currentIndex === -1) {
            nextIndex = direction > 0 ? 0 : navLinks.length - 1;
        } else {
            nextIndex = currentIndex + direction;
            if (nextIndex < 0) nextIndex = navLinks.length - 1;
            if (nextIndex >= navLinks.length) nextIndex = 0;
        }

        navLinks[nextIndex].focus();
    }

    // Touch gesture support for mobile menu
    setupTouchGestures(mobileNav, toggleMenu) {
        let startX = 0;
        let startY = 0;
        let isTracking = false;

        const handleTouchStart = (event) => {
            startX = event.touches[0].clientX;
            startY = event.touches[0].clientY;
            isTracking = true;
        };

        const handleTouchMove = (event) => {
            if (!isTracking) return;

            const currentX = event.touches[0].clientX;
            const currentY = event.touches[0].clientY;
            const diffX = startX - currentX;
            const diffY = startY - currentY;

            // Only handle horizontal swipes
            if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 50) {
                if (diffX > 0) {
                    // Swipe left - close menu
                    toggleMenu(true);
                }
                isTracking = false;
            }
        };

        const handleTouchEnd = () => {
            isTracking = false;
        };

        mobileNav.addEventListener('touchstart', handleTouchStart, { passive: true });
        mobileNav.addEventListener('touchmove', handleTouchMove, { passive: true });
        mobileNav.addEventListener('touchend', handleTouchEnd, { passive: true });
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