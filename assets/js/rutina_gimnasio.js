class RutinaManager {
  constructor() {
    this.dayNavItems = document.querySelectorAll('.day-nav-item');
    this.daySections = document.querySelectorAll('.day-card');
    this.mediaPlaceholders = document.querySelectorAll('.media-placeholder');
    this.init();
  }

  init() {
    this.setupDayNavigation();
    this.setupMediaPlaceholders();
    this.setupScrollHighlight();
  }

  setupDayNavigation() {
    if (!this.dayNavItems.length) return;

    this.dayNavItems.forEach(item => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        const href = item.getAttribute('href');
        if (!href || href === '#') return;
        const target = document.querySelector(href);
        if (!target) return;

        const header = document.querySelector('.header');
        const navBar = document.querySelector('.day-nav-wrapper');
        const headerH = header ? header.offsetHeight : 80;
        const navH = navBar ? navBar.offsetHeight : 80;
        const offset = headerH + navH + 20;

        const top = target.getBoundingClientRect().top + window.pageYOffset - offset;
        window.scrollTo({ top, behavior: 'smooth' });

        this.dayNavItems.forEach(n => n.classList.remove('active'));
        item.classList.add('active');
      });
    });
  }

  setupMediaPlaceholders() {
    this.mediaPlaceholders.forEach(el => {
      el.addEventListener('click', () => {
        const type = el.dataset.mediaType || 'media';
        const exercise = el.closest('tr')?.querySelector('.exercise-name')?.textContent?.trim() || 'ejercicio';
        if (el.classList.contains('has-media')) {
          this.openMediaViewer(el, exercise);
        } else {
          const msg = `Acá se mostrará ${type === 'video' ? 'un video' : 'una foto'} de "${exercise}".`;
          this.showToast(msg, type);
        }
      });
    });
  }

  openMediaViewer(el, exercise) {
    const src = el.dataset.src;
    const type = el.dataset.mediaType;
    if (!src) return;
    const modal = document.getElementById('mediaModal');
    if (!modal) return;
    const container = modal.querySelector('.modal-body');
    const label = modal.querySelector('.modal-title');

    if (label) label.textContent = exercise;
    if (!container) return;

    if (type === 'video') {
      container.innerHTML = `<video src="${src}" controls class="w-100 rounded" style="max-height:70vh"></video>`;
    } else {
      container.innerHTML = `<img src="${src}" alt="${exercise}" class="w-100 rounded" style="max-height:70vh;object-fit:contain">`;
    }

    const bsModal = new bootstrap.Modal(modal);
    bsModal.show();

    modal.addEventListener('hidden.bs.modal', () => { container.innerHTML = ''; }, { once: true });
  }

  showToast(msg, type = 'info') {
    const existing = document.querySelector('.rutina-toast');
    if (existing) existing.remove();

    const icon = type === 'video' ? 'bi-camera-video' : 'bi-image';
    const toast = document.createElement('div');
    toast.className = 'rutina-toast';
    toast.style.cssText = `
      position: fixed; bottom: 2rem; right: 2rem; z-index: 99999;
      padding: 1rem 1.5rem; border-radius: 16px;
      background: var(--surface-overlay); border: 1px solid var(--surface-border);
      backdrop-filter: blur(20px); color: var(--text-strong);
      box-shadow: 0 20px 48px rgba(0,0,0,0.35);
      display: flex; align-items: center; gap: 0.75rem;
      animation: toastIn 0.4s ease forwards;
      max-width: 400px;
    `;
    toast.innerHTML = `<i class="bi ${icon} text-info fs-5"></i><span>${msg}</span>`;
    document.body.appendChild(toast);

    const style = document.createElement('style');
    style.id = 'toast-style';
    if (!document.getElementById('toast-style')) {
      style.textContent = `
        @keyframes toastIn { from { opacity:0; transform:translateY(20px) scale(0.95); } to { opacity:1; transform:translateY(0) scale(1); } }
        @keyframes toastOut { from { opacity:1; transform:translateY(0) scale(1); } to { opacity:0; transform:translateY(20px) scale(0.95); } }
      `;
      document.head.appendChild(style);
    }

    setTimeout(() => {
      toast.style.animation = 'toastOut 0.3s ease forwards';
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }

  setupScrollHighlight() {
    if (!this.daySections.length || !this.dayNavItems.length) return;

    const update = () => {
      const scrollY = window.pageYOffset;
      const header = document.querySelector('.header');
      const navBar = document.querySelector('.day-nav-wrapper');
      const headerH = header ? header.offsetHeight : 80;
      const navH = navBar ? navBar.offsetHeight : 80;
      const offset = headerH + navH + 30;

      let activeId = null;
      this.daySections.forEach(section => {
        const top = section.offsetTop - offset;
        const bottom = top + section.offsetHeight;
        if (scrollY >= top && scrollY < bottom) activeId = section.id;
      });

      this.dayNavItems.forEach(item => {
        const targetId = item.getAttribute('href')?.replace('#', '');
        item.classList.toggle('active', targetId === activeId);
      });
    };

    window.addEventListener('scroll', update, { passive: true });
    setTimeout(update, 100);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  if (document.querySelector('.day-nav-item')) {
    new RutinaManager();
  }
});
