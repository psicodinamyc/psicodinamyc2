// Sistema de Inspiración
class SistemaInspiracion {
    constructor() {
        // Frases con estructura de objetos {text, author}
        this.frases = {
            motivacion: [
                { text: "El éxito es la suma de pequeños esfuerzos repetidos día tras día.", author: "Robert Collier" },
                { text: "Eres más fuerte de lo que imaginas y más capaz de lo que crees.", author: "Anónimo" },
                { text: "Cada nuevo día es una nueva oportunidad para reinventarte.", author: "Anónimo" },
                { text: "Lo imposible es solo una opinión.", author: "Paulo Coelho" },
                { text: "Cree en ti mismo y todo lo demás será posible.", author: "Anónimo" },
                {text: "No esperes. El tiempo nunca será justo.", author: "Napoleon Hill" },
                {text: "La única manera de hacer un gran trabajo es amar lo que haces.", author: "Steve Jobs" },
                {text: "El único lugar donde el éxito viene antes que el trabajo es en el diccionario.", author: "Vidal Sassoon" },
                {text: "No cuentes los días, haz que los días cuenten.", author: "Muhammad Ali" },
                {text: "La motivación es lo que te pone en marcha, el hábito es lo que hace que sigas.", author: "Jim Ryun" },
                {text: "El futuro pertenece a quienes creen en la belleza de sus sueños.", author: "Eleanor Roosevelt" },
                {text: "No te rindas. Sufre ahora y vive el resto de tu vida como un campeón.", author: "Muhammad Ali" },
                {text: "La única limitación que tienes es la que te pones a ti mismo.", author: "Anónimo" },
                {text: "El éxito no es para los que piensan que pueden hacer algo, sino para quienes lo hacen.", author: "Anónimo" },
                {text: "La diferencia entre lo imposible y lo posible radica en la determinación de una persona.", author: "Tommy Lasorda" }
            ],
            sabiduria: [
                { text: "La sabiduría no viene de la edad, sino de la educación y el aprendizaje.", author: "Anton Chejov" },
                { text: "El sabio aprende de los errores de otros, el tonto ni de los propios.", author: "Confucio" },
                { text: "La verdadera sabiduría está en reconocer la propia ignorancia.", author: "Sócrates" },
            { text: "Quien planta la semilla de la sabiduría, cosecha los frutos de la felicidad.", author: "Proverbio" },
            {text: "El conocimiento habla, pero la sabiduría escucha.", author: "Jimi Hendrix" },
            {text: "La sabiduría comienza en la maravilla.", author: "Sócrates" },
            {text: "No es sabio el que sabe muchas cosas, sino el que sabe lo que es necesario.", author: "Sócrates" },
            {text: "La sabiduría es la recompensa que obtienes por toda una vida de escuchar cuando preferirías haber hablado.", author: "Doug Larson" },
            {text: "Si eres el más inteligente en la habitación, estás en la habitación equivocada.", author: "Lindsay Bukingham" },
            {text: "Si eres bueno en algo, sabes que puedes hacerlo mejor.", author: "Lindsay Buckingham" }
            ],
            exito: [
                { text: "El éxito no es el destino, es el viaje.", author: "Zig Ziglar" },
                { text: "El fracaso es solo una oportunidad para empezar de nuevo de forma más inteligente.", author: "Henry Ford" },
                { text: "El éxito es 1% inspiración y 99% transpiración.", author: "Thomas Edison" },
                { text: "El éxito ocurre cuando la preparación se encuentra con la oportunidad.", author: "Séneca" }
            ],
            amor: [
                { text: "El amor no es encontrar a la persona perfecta, sino ver a una persona imperfecta de manera perfecta.", author: "Sam Keen" },
                { text: "Donde hay amor, hay vida.", author: "Mahatma Gandhi" },
                { text: "El amor es el puente entre dos almas.", author: "Rumi" },
                { text: "Amar es encontrar en la felicidad de otro la propia felicidad.", author: "Gottfried Leibniz" }
            ],
            vida: [
                { text: "La vida es 10% lo que te pasa y 90% cómo reaccionas a ello.", author: "Charles Swindoll" },
                { text: "Vive como si fueras a morir mañana. Aprende como si fueras a vivir para siempre.", author: "Mahatma Gandhi" },
                { text: "La vida no se trata de encontrarte a ti mismo, se trata de crearte a ti mismo.", author: "George Bernard Shaw" },
                { text: "Cada día es una nueva vida para un sabio.", author: "Séneca" }
            ],
            budismo: [
                { text: "La paz viene de adentro. No la busques afuera.", author: "Buda" },
                { text: "No creas en nada solo porque lo hayas oído.", author: "Buda" },
                { text: "El sufrimiento es opcional, el dolor es inevitable.", author: "Buda" },
                { text: "Tres cosas no pueden permanecer mucho tiempo ocultas: el sol, la luna y la verdad.", author: "Buda" }
            ],
            catolico: [
                { text: "Dios no nos quita las dificultades, nos da la fuerza para superarlas.", author: "San Juan Pablo II" },
                { text: "La fe puede mover montañas, pero no olvides llevar una pala.", author: "Proverbio" },
                { text: "En las manos de Dios hasta los quebrados pueden ser útiles.", author: "Santa Teresa de Calcuta" },
                { text: "Ora como si todo dependiera de Dios, actúa como si todo dependiera de ti.", author: "San Ignacio de Loyola" }
            ]
        };
        
        this.categoriaActual = 'motivacion';
        this.fraseActual = 0;
        
        this.init();
    }

    init() {
        this.cargarFrasesBudistas();
        this.cargarFrasesPersonalizadas();
        this.configurarEventListeners();
        this.actualizarCategoriaActiva();
        this.mostrarFraseAleatoria(); // Mostrar frase aleatoria inicial
        
        // Agregar animación de aparición al contenido principal
        const mainCard = document.querySelector('.main-card');
        if (mainCard) {
            mainCard.classList.add('animate-fade-in');
        }
    }

    cargarFrasesBudistas() {
        const frasesBudistas = JSON.parse(localStorage.getItem('buddhistQuotes')) || [];
        this.frases.budismo = frasesBudistas.map(frase => `"${frase.text}" - ${frase.author}`);
        
        // Si no hay frases budistas, agregar algunas por defecto
        if (this.frases.budismo.length === 0) {
            this.frases.budismo = [
                '"La paz viene de adentro. No la busques afuera." - Buda',
                '"No creas en nada solo porque lo hayas oído. No creas en tradiciones porque han sido pasadas por generaciones." - Buda',
                '"El sufrimiento es opcional, el dolor es inevitable." - Buda',
                '"Tres cosas no pueden permanecer mucho tiempo ocultas: el sol, la luna y la verdad." - Buda',
                '"La mente es todo. Lo que piensas, te conviertes." - Buda'
            ];
        }
    }

    configurarEventListeners() {
        // Botones de categoría
        document.querySelectorAll('.btn-category').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const categoria = e.currentTarget.dataset.category;
                this.cambiarCategoria(categoria);
            });
        });

        // Botones de acción
        const nextButton = document.getElementById('nextQuote');
        const shareButton = document.getElementById('shareQuote');
        
        if (nextButton) {
            nextButton.addEventListener('click', () => this.siguienteFrase());
        }
        if (shareButton) {
            shareButton.addEventListener('click', () => this.compartirFrase());
        }
        
        // Botones de redes sociales (funcionalidad extendida)
        const shareButtons = ['shareTwitter', 'shareFacebook', 'shareWhatsApp', 'shareLinkedIn'];
        shareButtons.forEach(id => {
            const btn = document.getElementById(id);
            if (btn) {
                btn.addEventListener('click', () => {
                    const quoteText = document.getElementById('quoteText').textContent;
                    const quoteAuthor = document.getElementById('quoteAuthor').textContent;
                    const text = `"${quoteText}" - ${quoteAuthor}`;
                    
                    if (id === 'shareTwitter') {
                        window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`, '_blank', 'width=600,height=400');
                    } else if (id === 'shareFacebook') {
                        window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}&quote=${encodeURIComponent(text)}`, '_blank', 'width=600,height=400');
                    } else if (id === 'shareWhatsApp') {
                        window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'width=600,height=400');
                    } else if (id === 'shareLinkedIn') {
                        window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}&summary=${encodeURIComponent(text)}`, '_blank', 'width=600,height=400');
                    }
                });
            }
        });
        
        // Botones de redes sociales (método de clase)
        const socialButtons = {
            'shareTwitter': () => this.compartirEnTwitter(),
            'shareFacebook': () => this.compartirEnFacebook(),
            'shareWhatsApp': () => this.compartirEnWhatsApp(),
            'shareLinkedIn': () => this.compartirEnLinkedIn()
        };
        
        Object.entries(socialButtons).forEach(([id, handler]) => {
            const button = document.getElementById(id);
            if (button) {
                button.addEventListener('click', handler);
            }
        });
        
        // Form para agregar nuevas frases
        const quoteForm = document.getElementById('quoteForm');
        if (quoteForm) {
            quoteForm.addEventListener('submit', (e) => this.agregarFrase(e));
        }
        
        // Botones para mostrar/ocultar formulario
        const toggleAddFormBtn = document.getElementById('toggleAddForm');
        const cancelAddFormBtn = document.getElementById('cancelAddForm');
        
        if (toggleAddFormBtn) {
            toggleAddFormBtn.addEventListener('click', () => this.mostrarFormularioAgregar());
        }
        if (cancelAddFormBtn) {
            cancelAddFormBtn.addEventListener('click', () => this.ocultarFormularioAgregar());
        }
    }

    cambiarCategoria(categoria) {
        this.categoriaActual = categoria;
        this.actualizarCategoriaActiva();
        this.mostrarFraseAleatoria(); // Mostrar frase aleatoria al cambiar categoría
    }

    actualizarCategoriaActiva() {
        document.querySelectorAll('.btn-category').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.category === this.categoriaActual) {
                btn.classList.add('active');
            }
        });
    }

    mostrarFrase() {
        const quoteElement = document.getElementById('quoteText');
        const authorElement = document.getElementById('quoteAuthor');
        
        if (!quoteElement) {
            // Element doesn't exist on this page, skip silently
            return;
        }
        
        const frases = this.frases[this.categoriaActual];
        if (frases && frases.length > 0) {
            const frase = frases[this.fraseActual];
            
            // Si la frase es un objeto con text y author
            if (typeof frase === 'object' && frase.text) {
                quoteElement.textContent = frase.text;
                if (authorElement) {
                    authorElement.textContent = frase.author || 'Anónimo';
                }
            } else {
                // Si es una cadena de texto simple (para compatibilidad)
                quoteElement.textContent = frase;
                if (authorElement) {
                    authorElement.textContent = 'Anónimo';
                }
            }
        } else {
            quoteElement.textContent = 'Ninguna frase disponible para esta categoría.';
            if (authorElement) {
                authorElement.textContent = '';
            }
        }
        
        // Actualizar estadísticas
        this.actualizarEstadisticas();
    }

    siguienteFrase() {
        this.mostrarFraseAleatoria();
    }

    // Método para mostrar una frase aleatoria (como en el script inline)
    mostrarFraseAleatoria() {
        const frases = this.frases[this.categoriaActual];
        if (frases && frases.length > 0) {
            // Generar índice aleatorio
            const randomIndex = Math.floor(Math.random() * frases.length);
            this.fraseActual = randomIndex;
            this.mostrarFrase();
            
            // Agregar efecto de animación
            const elementoFrase = document.getElementById('quoteText');
            if (elementoFrase) {
                elementoFrase.style.opacity = '0';
                setTimeout(() => {
                    elementoFrase.style.opacity = '1';
                }, 150);
            }
        }
    }

    obtenerFraseActual() {
        const frases = this.frases[this.categoriaActual];
        return frases && frases.length > 0 ? frases[this.fraseActual] : '';
    }

    compartirFrase() {
        const frase = this.obtenerFraseActual();
        if (navigator.share) {
            navigator.share({
                title: 'Frase Inspiradora',
                text: frase,
                url: window.location.href
            });
        } else {
            // Fallback - copiar al portapapeles
            navigator.clipboard.writeText(frase).then(() => {
                this.mostrarNotificacion('¡Frase copiada al portapapeles!');
            });
        }
    }

    compartirEnTwitter() {
        const frase = this.obtenerFraseActual();
        const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(frase)}&url=${encodeURIComponent(window.location.href)}`;
        window.open(url, '_blank');
    }

    compartirEnFacebook() {
        const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}&quote=${encodeURIComponent(this.obtenerFraseActual())}`;
        window.open(url, '_blank');
    }

    compartirEnWhatsApp() {
        const frase = this.obtenerFraseActual();
        const url = `https://wa.me/?text=${encodeURIComponent(frase + ' - ' + window.location.href)}`;
        window.open(url, '_blank');
    }

    compartirEnLinkedIn() {
        const frase = this.obtenerFraseActual();
        const url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}&summary=${encodeURIComponent(frase)}`;
        window.open(url, '_blank');
    }

    mostrarNotificacion(mensaje, tipo = 'success') {
        const notificacion = document.createElement('div');
        const iconClass = tipo === 'success' ? 'check-circle' : 'exclamation-triangle';
        const alertClass = tipo === 'success' ? 'alert-success' : 'alert-danger';
        
        notificacion.className = `alert ${alertClass} position-fixed`;
        notificacion.style.cssText = `
            top: 20px;
            right: 20px;
            z-index: 9999;
            max-width: 300px;
            border-radius: 15px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
            animation: slideInRight 0.3s ease;
        `;
        notificacion.innerHTML = `
            <i class="bi bi-${iconClass}"></i>
            ${mensaje}
        `;

        document.body.appendChild(notificacion);

        setTimeout(() => {
            notificacion.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                if (notificacion.parentNode) {
                    notificacion.parentNode.removeChild(notificacion);
                }
            }, 300);
        }, 3000);
    }

    // Método para agregar nueva frase
    agregarFrase(event) {
        event.preventDefault();
        
        const form = event.target;
        const categoria = form.querySelector('#newQuoteCategory').value;
        const autor = form.querySelector('#newQuoteAuthor').value.trim();
        const texto = form.querySelector('#newQuoteText').value.trim();
        
        // Validar campos
        if (!categoria || !autor || !texto) {
            this.mostrarNotificacion('Por favor, completa todos los campos', 'error');
            return;
        }
        
        // Formatear la frase
        const fraseFormateada = `"${texto}" - ${autor}`;
        
        // Cargar frases existentes del localStorage
        const frasesGuardadas = JSON.parse(localStorage.getItem('inspirationalQuotes')) || {};
        
        // Inicializar la categoría si no existe
        if (!frasesGuardadas[categoria]) {
            frasesGuardadas[categoria] = [];
        }
        
        // Agregar la nueva frase
        frasesGuardadas[categoria].push({
            text: texto,
            author: autor,
            dateAdded: new Date().toISOString()
        });
        
        // Guardar en localStorage
        localStorage.setItem('inspirationalQuotes', JSON.stringify(frasesGuardadas));
        
        // Actualizar las frases en memoria
        this.cargarFrasesPersonalizadas();
        
        // Limpiar formulario
        form.reset();
        
        // Ocultar formulario
        this.ocultarFormularioAgregar();
        
        // Mostrar notificación de éxito
        this.mostrarNotificacion(`¡Frase agregada a la categoría "${this.getNombreCategoria(categoria)}"!`, 'success');
        
        // Si estamos en la categoría donde se agregó, actualizar la vista
        if (this.categoriaActual === categoria) {
            this.mostrarFrase();
        }
        
        // Actualizar estadísticas
        this.actualizarEstadisticas();
    }
    
    // Cargar frases personalizadas del localStorage
    cargarFrasesPersonalizadas() {
        const frasesGuardadas = JSON.parse(localStorage.getItem('inspirationalQuotes')) || {};
        
        // Agregar frases personalizadas a cada categoría
        Object.keys(frasesGuardadas).forEach(categoria => {
            if (this.frases[categoria]) {
                const frasesPersonalizadas = frasesGuardadas[categoria].map(frase => 
                    `"${frase.text}" - ${frase.author}`
                );
                
                // Combinar frases por defecto con personalizadas (evitar duplicados)
                const frasesOriginales = this.frases[categoria].filter(frase => 
                    !frasesPersonalizadas.includes(frase)
                );
                
                this.frases[categoria] = [...frasesOriginales, ...frasesPersonalizadas];
            }
        });
    }
    
    // Obtener nombre de categoría en español
    getNombreCategoria(categoria) {
        const nombres = {
            'motivacion': 'Motivación',
            'sabiduria': 'Sabiduría',
            'exito': 'Éxito',
            'amor': 'Amor',
            'vida': 'Vida',
            'budismo': 'Budismo',
            'catolico': 'Católico'
        };
        return nombres[categoria] || categoria;
    }

    // Método para mostrar notificaciones de error
    mostrarNotificacion(mensaje, tipo = 'success') {
        const notificacion = document.createElement('div');
        const iconClass = tipo === 'success' ? 'check-circle' : 'exclamation-triangle';
        const alertClass = tipo === 'success' ? 'alert-success' : 'alert-danger';
        
        notificacion.className = `alert ${alertClass} position-fixed`;
        notificacion.style.cssText = `
            top: 20px;
            right: 20px;
            z-index: 9999;
            max-width: 300px;
            border-radius: 15px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
            animation: slideInRight 0.3s ease;
        `;
        notificacion.innerHTML = `
            <i class="bi bi-${iconClass}"></i>
            ${mensaje}
        `;

        document.body.appendChild(notificacion);

        setTimeout(() => {
            notificacion.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                if (notificacion.parentNode) {
                    notificacion.parentNode.removeChild(notificacion);
                }
            }, 300);
        }, 3000);
    }

    actualizarEstadisticas() {
        // Calcular totales
        let totalFrases = 0;
        let frasesPersonalizadas = 0;
        const estadisticasPorCategoria = {};

        // Contar frases por categoría
        Object.keys(this.frases).forEach(categoria => {
            const cantidad = this.frases[categoria].length;
            totalFrases += cantidad;
            estadisticasPorCategoria[categoria] = cantidad;
        });

        // Contar frases personalizadas (almacenadas en localStorage)
        const frasesCustom = JSON.parse(localStorage.getItem('inspirationalQuotes')) || {};
        Object.values(frasesCustom).forEach(categoriaFrases => {
            frasesPersonalizadas += categoriaFrases.length;
        });

        // Actualizar elementos del DOM
        const totalElement = document.getElementById('totalQuotes');
        const customElement = document.getElementById('customQuotes');
        const currentCategoryElement = document.getElementById('currentCategory');
        const categoryStatsElement = document.getElementById('categoryStats');

        if (totalElement) {
            totalElement.textContent = totalFrases.toLocaleString();
        }

        if (customElement) {
            customElement.textContent = frasesPersonalizadas.toLocaleString();
        }

        if (currentCategoryElement) {
            const categoriaTexto = this.obtenerNombreCategoria(this.categoriaActual);
            currentCategoryElement.textContent = categoriaTexto;
        }

        // Actualizar estadísticas por categoría
        if (categoryStatsElement) {
            const categoriasConNombres = {
                'motivacion': 'Motivación',
                'sabiduria': 'Sabiduría',
                'exito': 'Éxito',
                'amor': 'Amor',
                'vida': 'Vida',
                'budismo': 'Budismo',
                'catolico': 'Católico'
            };

            categoryStatsElement.innerHTML = '';
            
            Object.entries(estadisticasPorCategoria).forEach(([categoria, cantidad]) => {
                const col = document.createElement('div');
                col.className = 'col-md-6 col-lg-4 mb-2';
                
                const statItem = document.createElement('div');
                statItem.className = 'category-stat-item';
                
                const name = document.createElement('span');
                name.className = 'category-stat-name';
                name.textContent = categoriasConNombres[categoria] || categoria;
                
                const count = document.createElement('span');
                count.className = 'category-stat-count';
                count.textContent = cantidad;
                
                statItem.appendChild(name);
                statItem.appendChild(count);
                col.appendChild(statItem);
                categoryStatsElement.appendChild(col);
            });
        }
    }

    obtenerNombreCategoria(categoria) {
        const nombres = {
            'motivacion': 'Motivación',
            'sabiduria': 'Sabiduría',
            'exito': 'Éxito',
            'amor': 'Amor',
            'vida': 'Vida',
            'budismo': 'Budismo',
            'catolico': 'Católico'
        };
        return nombres[categoria] || categoria;
    }

    mostrarFormularioAgregar() {
        const addSection = document.getElementById('addQuoteSection');
        const toggleBtn = document.getElementById('toggleAddForm');
        
        if (addSection) {
            addSection.classList.remove('d-none');
            addSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        
        if (toggleBtn) {
            toggleBtn.innerHTML = '<i class="bi bi-x-circle me-2 icon-hover icon-lg"></i>Cancelar';
        }
    }

    ocultarFormularioAgregar() {
        const addSection = document.getElementById('addQuoteSection');
        const toggleBtn = document.getElementById('toggleAddForm');
        const form = document.getElementById('quoteForm');
        
        if (addSection) {
            addSection.classList.add('d-none');
        }
        
        if (toggleBtn) {
            toggleBtn.innerHTML = '<i class="bi bi-plus-circle me-2 icon-hover icon-lg"></i>Agregar Frase';
        }
        
        if (form) {
            form.reset();
        }
    }
}

// Estilos de animación
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            opacity: 0;
            transform: translateX(100%);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }
    
    @keyframes slideOutRight {
        from {
            opacity: 1;
            transform: translateX(0);
        }
        to {
            opacity: 0;
            transform: translateX(100%);
        }
    }
    
    @keyframes bounceIn {
        0% {
            transform: scale(0.3);
            opacity: 0;
        }
        50% {
            transform: scale(1.05);
        }
        70% {
            transform: scale(0.9);
        }
        100% {
            transform: scale(1);
            opacity: 1;
        }
    }
    
    .animate-fade-in {
        animation: fadeIn 0.8s ease-in-out;
    }
    
    @keyframes fadeIn {
        from {
            opacity: 0;
            transform: translateY(20px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
`;
document.head.appendChild(style);

// ===============================================
// FUNCIÓN SIMPLE PARA REEMPLAZAR EL SCRIPT INLINE
// ===============================================

// Función simple que replica la funcionalidad del script inline
function initSimpleInspiration() {
    const quotes = {
        motivacion: [
            { text: "El éxito es la suma de pequeños esfuerzos repetidos día tras día.", author: "Robert Collier" },
            { text: "Eres más fuerte de lo que imaginas y más capaz de lo que crees.", author: "Anónimo" },
            { text: "Cada nuevo día es una nueva oportunidad para reinventarte.", author: "Anónimo" },
            { text: "Lo imposible es solo una opinión.", author: "Paulo Coelho" },
            { text: "Cree en ti mismo y todo lo demás será posible.", author: "Anónimo" }
        ],
        sabiduria: [
            { text: "La sabiduría no viene de la edad, sino de la educación y el aprendizaje.", author: "Anton Chejov" },
            { text: "El sabio aprende de los errores de otros, el tonto ni de los propios.", author: "Confucio" },
            { text: "La verdadera sabiduría está en reconocer la propia ignorancia.", author: "Sócrates" },
            { text: "Quien planta la semilla de la sabiduría, cosecha los frutos de la felicidad.", author: "Proverbio" }
        ],
        exito: [
            { text: "El éxito no es el destino, es el viaje.", author: "Zig Ziglar" },
            { text: "El fracaso es solo una oportunidad para empezar de nuevo de forma más inteligente.", author: "Henry Ford" },
            { text: "El éxito es 1% inspiración y 99% transpiración.", author: "Thomas Edison" },
            { text: "El éxito ocurre cuando la preparación se encuentra con la oportunidad.", author: "Séneca" }
        ],
        amor: [
            { text: "El amor no es encontrar a la persona perfecta, sino ver a una persona imperfecta de manera perfecta.", author: "Sam Keen" },
            { text: "Donde hay amor, hay vida.", author: "Mahatma Gandhi" },
            { text: "El amor es el puente entre dos almas.", author: "Rumi" },
            { text: "Amar es encontrar en la felicidad de otro la propia felicidad.", author: "Gottfried Leibniz" }
        ],
        vida: [
            { text: "La vida es 10% lo que te pasa y 90% cómo reaccionas a ello.", author: "Charles Swindoll" },
            { text: "Vive como si fueras a morir mañana. Aprende como si fueras a vivir para siempre.", author: "Mahatma Gandhi" },
            { text: "La vida no se trata de encontrarte a ti mismo, se trata de crearte a ti mismo.", author: "George Bernard Shaw" },
            { text: "Cada día es una nueva vida para un sabio.", author: "Séneca" }
        ],
        budismo: [
            { text: "La paz viene de adentro. No la busques afuera.", author: "Buda" },
            { text: "No creas en nada solo porque lo hayas oído.", author: "Buda" },
            { text: "El sufrimiento es opcional, el dolor es inevitable.", author: "Buda" },
            { text: "Tres cosas no pueden permanecer mucho tiempo ocultas: el sol, la luna y la verdad.", author: "Buda" }
        ],
        catolico: [
            { text: "Dios no nos quita las dificultades, nos da la fuerza para superarlas.", author: "San Juan Pablo II" },
            { text: "La fe puede mover montañas, pero no olvides llevar una pala.", author: "Proverbio" },
            { text: "En las manos de Dios hasta los quebrados pueden ser útiles.", author: "Santa Teresa de Calcuta" },
            { text: "Ora como si todo dependiera de Dios, actúa como si todo dependiera de ti.", author: "San Ignacio de Loyola" }
        ]
    };

    let currentCategory = 'motivacion';

    function showQuote(category) {
        const categoryQuotes = quotes[category];
        if (!categoryQuotes || categoryQuotes.length === 0) return;
        
        const randomIndex = Math.floor(Math.random() * categoryQuotes.length);
        const quote = categoryQuotes[randomIndex];
        
        document.getElementById('quoteText').textContent = quote.text;
        document.getElementById('quoteAuthor').textContent = quote.author;
        
        // Optional: Log category change for debugging
        console.log(`Showing quote from category: ${category}`);
    }

    function changeCategory(category) {
        currentCategory = category;
        
        // Update active button
        document.querySelectorAll('.btn-category').forEach(btn => {
            btn.classList.remove('active');
            btn.setAttribute('aria-selected', 'false');
            if (btn.dataset.category === category) {
                btn.classList.add('active');
                btn.setAttribute('aria-selected', 'true');
            }
        });
        
        showQuote(category);
    }

    // Category buttons
    document.querySelectorAll('.btn-category').forEach(btn => {
        btn.addEventListener('click', function() {
            changeCategory(this.dataset.category);
        });
    });
    
    // Next quote button
    const nextBtn = document.getElementById('nextQuote');
    if (nextBtn) {
        nextBtn.addEventListener('click', function() {
            showQuote(currentCategory);
        });
    }
    
    // Share buttons
    const shareButtons = ['shareTwitter', 'shareFacebook', 'shareWhatsApp', 'shareLinkedIn'];
    shareButtons.forEach(id => {
        const btn = document.getElementById(id);
        if (btn) {
            btn.addEventListener('click', function() {
                const quoteText = document.getElementById('quoteText').textContent;
                const quoteAuthor = document.getElementById('quoteAuthor').textContent;
                const text = `"${quoteText}" - ${quoteAuthor}`;
                
                if (id === 'shareTwitter') window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`, '_blank', 'width=600,height=400');
                else if (id === 'shareFacebook') window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}&quote=${encodeURIComponent(text)}`, '_blank', 'width=600,height=400');
                else if (id === 'shareWhatsApp') window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'width=600,height=400');
                else if (id === 'shareLinkedIn') window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}&summary=${encodeURIComponent(text)}`, '_blank', 'width=600,height=400');
            });
        }
    });
    
    // Show initial quote
    showQuote(currentCategory);
}

// Inicializar el sistema de inspiración cuando se carga la página
let sistemaInspiracion;
document.addEventListener('DOMContentLoaded', () => {
    // Inicializar la funcionalidad simple siempre
    if (document.getElementById('quoteText') || document.querySelector('.btn-category')) {
        initSimpleInspiration();
        
        // También inicializar la clase completa para funcionalidades avanzadas
        sistemaInspiracion = new SistemaInspiracion();
    }
    
    // Animaciones adicionales para los botones
    setTimeout(() => {
        document.querySelectorAll('.btn-category').forEach((btn, index) => {
            setTimeout(() => {
                btn.style.animation = 'bounceIn 0.6s ease forwards';
            }, index * 100);
        });
    }, 500);
    
    // Actualizar automáticamente las frases budistas cuando cambien en localStorage
    window.addEventListener('storage', (e) => {
        if (e.key === 'buddhistQuotes' && sistemaInspiracion) {
            sistemaInspiracion.cargarFrasesBudistas();
            if (sistemaInspiracion.categoriaActual === 'budismo') {
                sistemaInspiracion.mostrarFrase();
            }
        }
    });
});

// Exportar al ámbito global
window.sistemaInspiracion = sistemaInspiracion;

// ===============================================
// BLOG FUNCTIONALITY
// ===============================================

class BlogManager {
    constructor() {
        this.initShareButtons();
        this.initNewsletterForm();
        this.initArticleTracking();
    }

    initShareButtons() {
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('share-btn') || e.target.closest('.share-btn')) {
                e.preventDefault();
                const button = e.target.classList.contains('share-btn') ? e.target : e.target.closest('.share-btn');
                const articleUrl = button.dataset.articleUrl;
                const articleTitle = button.dataset.articleTitle || document.title;
                this.shareArticle(articleUrl, articleTitle);
            }
        });
    }

    shareArticle(url, title) {
        const fullUrl = window.location.origin + '/' + url;
        const shareText = `${title} - ${fullUrl}`;

        if (navigator.share) {
            // Use native Web Share API if available
            navigator.share({
                title: title,
                text: `Artículo interesante sobre salud mental: ${title}`,
                url: fullUrl
            }).catch((error) => {
                console.log('Error sharing:', error);
                this.fallbackShare(fullUrl, shareText);
            });
        } else {
            this.fallbackShare(fullUrl, shareText);
        }
    }

    fallbackShare(url, shareText) {
        // Create share modal
        const modal = document.createElement('div');
        modal.className = 'share-modal';
        modal.innerHTML = `
            <div class="share-modal-content">
                <div class="share-modal-header">
                    <h4>Compartir artículo</h4>
                    <button class="share-modal-close">&times;</button>
                </div>
                <div class="share-modal-body">
                    <div class="share-options">
                        <button class="share-option" data-platform="whatsapp">
                            <i class="bi bi-whatsapp"></i>
                            WhatsApp
                        </button>
                        <button class="share-option" data-platform="telegram">
                            <i class="bi bi-telegram"></i>
                            Telegram
                        </button>
                        <button class="share-option" data-platform="facebook">
                            <i class="bi bi-facebook"></i>
                            Facebook
                        </button>
                        <button class="share-option" data-platform="twitter">
                            <i class="bi bi-twitter"></i>
                            Twitter
                        </button>
                        <button class="share-option" data-platform="linkedin">
                            <i class="bi bi-linkedin"></i>
                            LinkedIn
                        </button>
                        <button class="share-option" data-platform="copy">
                            <i class="bi bi-clipboard"></i>
                            Copiar enlace
                        </button>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        // Handle share options
        modal.addEventListener('click', (e) => {
            if (e.target.classList.contains('share-option') || e.target.closest('.share-option')) {
                const option = e.target.classList.contains('share-option') ? e.target : e.target.closest('.share-option');
                const platform = option.dataset.platform;
                this.handleSharePlatform(platform, url, shareText);
                document.body.removeChild(modal);
            }
            
            if (e.target.classList.contains('share-modal-close') || e.target.classList.contains('share-modal')) {
                document.body.removeChild(modal);
            }
        });

        // Style the modal
        const style = document.createElement('style');
        style.textContent = `
            .share-modal {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.5);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 10000;
            }
            .share-modal-content {
                background: var(--glass-background);
                backdrop-filter: blur(20px);
                border: 1px solid var(--glass-border);
                border-radius: 20px;
                padding: 0;
                max-width: 400px;
                width: 90%;
                animation: modalSlideIn 0.3s ease;
            }
            .share-modal-header {
                padding: 1.5rem;
                border-bottom: 1px solid var(--glass-border);
                display: flex;
                justify-content: space-between;
                align-items: center;
            }
            .share-modal-header h4 {
                margin: 0;
                color: var(--text-primary);
            }
            .share-modal-close {
                background: none;
                border: none;
                font-size: 1.5rem;
                color: var(--text-muted);
                cursor: pointer;
            }
            .share-modal-body {
                padding: 1.5rem;
            }
            .share-options {
                display: grid;
                grid-template-columns: repeat(3, 1fr);
                gap: 1rem;
            }
            .share-option {
                display: flex;
                flex-direction: column;
                align-items: center;
                padding: 1rem;
                background: var(--background-secondary);
                border: 1px solid var(--border-color);
                border-radius: 12px;
                cursor: pointer;
                transition: all 0.3s ease;
                text-decoration: none;
                color: var(--text-primary);
            }
            .share-option:hover {
                background: var(--primary-color);
                color: white;
                transform: translateY(-2px);
            }
            .share-option i {
                font-size: 1.5rem;
                margin-bottom: 0.5rem;
            }
            @keyframes modalSlideIn {
                from { opacity: 0; transform: scale(0.9); }
                to { opacity: 1; transform: scale(1); }
            }
        `;
        document.head.appendChild(style);
    }

    handleSharePlatform(platform, url, shareText) {
        const encodedUrl = encodeURIComponent(url);
        const encodedText = encodeURIComponent(shareText);

        switch (platform) {
            case 'whatsapp':
                window.open(`https://wa.me/?text=${encodedText}`, '_blank');
                break;
            case 'telegram':
                window.open(`https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`, '_blank');
                break;
            case 'facebook':
                window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`, '_blank');
                break;
            case 'twitter':
                window.open(`https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedText}`, '_blank');
                break;
            case 'linkedin':
                window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`, '_blank');
                break;
            case 'copy':
                navigator.clipboard.writeText(url).then(() => {
                    this.showToast('Enlace copiado al portapapeles');
                }).catch(() => {
                    this.showToast('Error al copiar enlace');
                });
                break;
        }
    }

    initNewsletterForm() {
        const newsletterForm = document.querySelector('.newsletter-form');
        if (newsletterForm) {
            newsletterForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const email = newsletterForm.querySelector('input[type="email"]').value;
                this.subscribeToNewsletter(email);
            });
        }
    }

    subscribeToNewsletter(email) {
        // Simulate newsletter subscription
        console.log('Newsletter subscription for:', email);
        
        // You would normally send this to your backend
        // For now, just show a success message
        this.showToast('¡Gracias por suscribirte! Pronto recibirás nuestros artículos.');
        
        // Clear the form
        const emailInput = document.querySelector('.newsletter-form input[type="email"]');
        if (emailInput) {
            emailInput.value = '';
        }
    }

    initArticleTracking() {
        // Track article views and reading time
        const articles = document.querySelectorAll('[data-article-id]');
        articles.forEach(article => {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const articleId = entry.target.dataset.articleId;
                        this.trackArticleView(articleId);
                    }
                });
            }, { threshold: 0.5 });
            
            observer.observe(article);
        });
    }

    trackArticleView(articleId) {
        // Track article views (you would send this to analytics)
        console.log('Article viewed:', articleId);
        
        // Store in localStorage for local tracking
        const views = JSON.parse(localStorage.getItem('articleViews') || '{}');
        views[articleId] = (views[articleId] || 0) + 1;
        localStorage.setItem('articleViews', JSON.stringify(views));
    }

    showToast(message, type = 'success') {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.innerHTML = `
            <div class="toast-content">
                <i class="bi bi-${type === 'success' ? 'check-circle' : 'exclamation-circle'} me-2"></i>
                ${message}
            </div>
        `;

        // Style the toast
        const style = document.createElement('style');
        style.textContent = `
            .toast {
                position: fixed;
                top: 20px;
                right: 20px;
                background: var(--glass-background);
                backdrop-filter: blur(20px);
                border: 1px solid var(--glass-border);
                border-radius: 12px;
                padding: 1rem 1.5rem;
                color: var(--text-primary);
                z-index: 10001;
                animation: toastSlideIn 0.3s ease;
            }
            .toast-success {
                border-left: 4px solid #28a745;
            }
            .toast-error {
                border-left: 4px solid #dc3545;
            }
            .toast-content {
                display: flex;
                align-items: center;
                font-weight: 500;
            }
            @keyframes toastSlideIn {
                from { opacity: 0; transform: translateX(100%); }
                to { opacity: 1; transform: translateX(0); }
            }
            @keyframes toastSlideOut {
                from { opacity: 1; transform: translateX(0); }
                to { opacity: 0; transform: translateX(100%); }
            }
        `;
        document.head.appendChild(style);

        document.body.appendChild(toast);

        // Remove toast after 3 seconds
        setTimeout(() => {
            toast.style.animation = 'toastSlideOut 0.3s ease';
            setTimeout(() => {
                if (document.body.contains(toast)) {
                    document.body.removeChild(toast);
                }
                if (document.head.contains(style)) {
                    document.head.removeChild(style);
                }
            }, 300);
        }, 3000);
    }
}

// Initialize blog manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const blogManager = new BlogManager();
    window.blogManager = blogManager;
});

// ===============================================
// MAP & CONTACT FUNCTIONALITY
// ===============================================

// Get directions to the clinic
function getDirections() {
    const userAgent = navigator.userAgent;
    const address = "Resistencia, Chaco, Argentina";
    
    if (/iPhone|iPad|iPod/.test(userAgent)) {
        // iOS - open in Apple Maps
        window.open(`maps://maps.google.com/maps?daddr=${encodeURIComponent(address)}`, '_blank');
    } else if (/Android/.test(userAgent)) {
        // Android - open in Google Maps app
        window.open(`google.navigation:q=${encodeURIComponent(address)}`, '_blank');
    } else {
        // Desktop - open in Google Maps web
        window.open(`https://maps.google.com/maps?daddr=${encodeURIComponent(address)}`, '_blank');
    }
}

// Share location
function shareLocation() {
    const locationData = {
        title: 'Consultorio Dr. Mauricio Villamandos',
        text: 'Centro de Psiquiatría y Diagnóstico Neuropsiquiátrico en Resistencia, Chaco',
        url: 'https://maps.google.com/?q=Resistencia,Chaco,Argentina'
    };

    if (navigator.share) {
        navigator.share(locationData).catch((error) => {
            console.log('Error sharing location:', error);
            fallbackShareLocation(locationData);
        });
    } else {
        fallbackShareLocation(locationData);
    }
}

// Fallback share location
function fallbackShareLocation(locationData) {
    const shareText = `${locationData.title}\n${locationData.text}\n${locationData.url}`;
    
    if (navigator.clipboard) {
        navigator.clipboard.writeText(shareText).then(() => {
            showLocationToast('Información de ubicación copiada al portapapeles');
        }).catch(() => {
            showLocationToast('Error al copiar la información');
        });
    } else {
        // Fallback for older browsers
        const textArea = document.createElement('textarea');
        textArea.value = shareText;
        document.body.appendChild(textArea);
        textArea.select();
        try {
            document.execCommand('copy');
            showLocationToast('Información de ubicación copiada al portapapeles');
        } catch (err) {
            showLocationToast('Error al copiar la información');
        }
        document.body.removeChild(textArea);
    }
}

// Show location toast notification
function showLocationToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `location-toast toast-${type}`;
    toast.innerHTML = `
        <div class="toast-content">
            <i class="bi bi-${type === 'info' ? 'info-circle' : 'check-circle'} me-2"></i>
            ${message}
        </div>
    `;

    // Style the toast
    const style = document.createElement('style');
    style.textContent = `
        .location-toast {
            position: fixed;
            top: 20px;
            right: 20px;
            background: var(--glass-background);
            backdrop-filter: blur(20px);
            border: 1px solid var(--glass-border);
            border-radius: 12px;
            padding: 1rem 1.5rem;
            color: var(--text-primary);
            z-index: 10001;
            animation: toastSlideIn 0.3s ease;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
        }
        .location-toast.toast-info {
            border-left: 4px solid #17a2b8;
        }
        .location-toast.toast-success {
            border-left: 4px solid #28a745;
        }
        .location-toast .toast-content {
            display: flex;
            align-items: center;
            font-weight: 500;
        }
    `;
    document.head.appendChild(style);

    document.body.appendChild(toast);

    // Remove toast after 3 seconds
    setTimeout(() => {
        toast.style.animation = 'toastSlideOut 0.3s ease';
        setTimeout(() => {
            if (document.body.contains(toast)) {
                document.body.removeChild(toast);
            }
            if (document.head.contains(style)) {
                document.head.removeChild(style);
            }
        }, 300);
    }, 3000);
}

// Contact form handling (if you add one later)
class ContactManager {
    constructor() {
        this.initContactForm();
        this.initPhoneLinks();
    }

    initContactForm() {
        const contactForm = document.querySelector('#contact-form');
        if (contactForm) {
            contactForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleContactSubmission(contactForm);
            });
        }
    }

    initPhoneLinks() {
        // Add click tracking for phone and WhatsApp links
        document.addEventListener('click', (e) => {
            if (e.target.closest('a[href^="tel:"]')) {
                this.trackContactAction('phone_call');
            }
            if (e.target.closest('a[href^="https://wa.me/"]')) {
                this.trackContactAction('whatsapp_click');
            }
        });
    }

    trackContactAction(action) {
        // Track contact interactions (you would send this to analytics)
        console.log('Contact action:', action);
        
        // Store in localStorage for local tracking
        const actions = JSON.parse(localStorage.getItem('contactActions') || '[]');
        actions.push({
            action: action,
            timestamp: new Date().toISOString()
        });
        localStorage.setItem('contactActions', JSON.stringify(actions));
    }

    handleContactSubmission(form) {
        const formData = new FormData(form);
        const data = Object.fromEntries(formData);
        
        // Here you would normally send to your backend
        console.log('Contact form submitted:', data);
        
        // Show success message
        showLocationToast('Mensaje enviado correctamente. Nos pondremos en contacto pronto.', 'success');
        
        // Clear form
        form.reset();
    }
}

// Initialize contact manager
document.addEventListener('DOMContentLoaded', () => {
    const contactManager = new ContactManager();
    window.contactManager = contactManager;
});
