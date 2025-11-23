/**
 * WHOQOL-BREF Demo – Evaluación de Calidad de Vida (OMS)
 * Autor: Dr. Mauricio Villamandos · Adaptación frontend moderna
 */

const WHOQOL_CONFIG = {
    totalQuestions: 26,
    domains: {
        general: {
            label: 'Calidad de Vida General',
            questions: ['q1', 'q2'],
            max: 10,
            color: '#6366f1'
        },
        physical: {
            label: 'Salud Física',
            questions: ['q3', 'q4', 'q10', 'q15', 'q16', 'q17', 'q18'],
            max: 35,
            color: '#ef4444'
        },
        psychological: {
            label: 'Salud Psicológica', 
            questions: ['q5', 'q6', 'q7', 'q11', 'q19', 'q26'],
            max: 30,
            color: '#f59e0b'
        },
        social: {
            label: 'Relaciones Sociales',
            questions: ['q20', 'q21', 'q22'],
            max: 15,
            color: '#10b981'
        },
        environment: {
            label: 'Medio Ambiente',
            questions: ['q8', 'q9', 'q12', 'q13', 'q14', 'q23', 'q24', 'q25'],
            max: 40,
            color: '#3b82f6'
        }
    },
    interpretationLevels: {
        excellent: { min: 80, max: 100, label: 'Excelente', class: 'excellent' },
        good: { min: 60, max: 79, label: 'Buena', class: 'good' },
        regular: { min: 40, max: 59, label: 'Regular', class: 'regular' },
        poor: { min: 20, max: 39, label: 'Pobre', class: 'poor' },
        very_poor: { min: 0, max: 19, label: 'Muy pobre', class: 'very-poor' }
    }
};

let whoqolChartInstance = null;
let signaturePad = null;

document.addEventListener('DOMContentLoaded', () => {
    if (!document.getElementById('whoqolForm')) return;
    
    initializePatientData();
    initializeForm();
    initializeChart();
    initializeSignature();
    
    updateProgress();
    updateResults();
});

function initializePatientData() {
    // Set current date
    const today = new Date().toISOString().split('T')[0];
    const dateInput = document.getElementById('patientDate');
    if (dateInput) {
        dateInput.value = today;
    }
}

function updateRadioSelection(selectedRadio) {
    // Remove selected class from all options in the same question group
    const questionName = selectedRadio.name;
    const allOptionsInGroup = document.querySelectorAll(`input[name="${questionName}"]`);
    
    allOptionsInGroup.forEach(radio => {
        const responseOption = radio.closest('.response-option');
        if (responseOption) {
            responseOption.classList.remove('selected');
        }
    });
    
    // Add selected class to the chosen option
    const selectedOption = selectedRadio.closest('.response-option');
    if (selectedOption) {
        selectedOption.classList.add('selected');
    }
}

function initializeForm() {
    // Add event listeners to all radio buttons
    const radioButtons = document.querySelectorAll('input[type="radio"]');
    radioButtons.forEach(radio => {
        radio.addEventListener('change', (e) => {
            // Update visual selection
            updateRadioSelection(e.target);
            updateProgress();
            updateResults();
        });
    });
    
    // Add event listeners to buttons
    const printButton = document.getElementById('printButton');
    if (printButton) {
        printButton.addEventListener('click', printReport);
    }
    
    const resetButton = document.getElementById('resetButton');
    if (resetButton) {
        resetButton.addEventListener('click', resetForm);
    }
}

function updateProgress() {
    const totalQuestions = Object.values(WHOQOL_CONFIG.domains)
        .reduce((sum, domain) => sum + domain.questions.length, 0);
    
    let answeredCount = 0;
    
    Object.values(WHOQOL_CONFIG.domains).forEach(domain => {
        domain.questions.forEach(questionName => {
            const checked = document.querySelector(`input[name="${questionName}"]:checked`);
            if (checked) answeredCount++;
        });
    });
    
    const progressPercentage = (answeredCount / totalQuestions) * 100;
    
    // Update progress elements
    const progressBar = document.getElementById('progressBar');
    const answeredCountEl = document.getElementById('answeredCount');
    const pendingCountEl = document.getElementById('pendingCount');
    const progressTextEl = document.getElementById('progressText');
    
    if (progressBar) {
        progressBar.style.width = `${progressPercentage}%`;
        progressBar.setAttribute('aria-valuenow', answeredCount);
    }
    
    if (answeredCountEl) {
        answeredCountEl.textContent = `${answeredCount} preguntas respondidas`;
    }
    
    if (pendingCountEl) {
        pendingCountEl.textContent = `${totalQuestions - answeredCount} pendientes`;
    }
    
    if (progressTextEl) {
        progressTextEl.textContent = `${answeredCount}/${totalQuestions}`;
    }
}

function updateResults() {
    const domainScores = {};
    let totalScore = 0;
    let validDomains = 0;
    
    // Calculate scores for each domain
    Object.entries(WHOQOL_CONFIG.domains).forEach(([domainKey, domain]) => {
        let domainSum = 0;
        let answeredQuestions = 0;
        
        domain.questions.forEach(questionName => {
            const checked = document.querySelector(`input[name="${questionName}"]:checked`);
            if (checked) {
                domainSum += parseInt(checked.value);
                answeredQuestions++;
            }
        });
        
        if (answeredQuestions > 0) {
            // Transform to 0-100 scale
            const domainAverage = domainSum / answeredQuestions;
            const scaledScore = ((domainAverage - 1) / 4) * 100;
            domainScores[domainKey] = Math.round(scaledScore);
            
            if (domainKey !== 'general') {
                totalScore += scaledScore;
                validDomains++;
            }
        } else {
            domainScores[domainKey] = 0;
        }
    });
    
    // Calculate overall quality of life
    const overallScore = validDomains > 0 ? Math.round(totalScore / validDomains) : 0;
    
    // Update domain score displays
    updateDomainScores(domainScores);
    
    // Update total score
    updateTotalScore(overallScore);
    
    // Update chart
    updateChart(domainScores);
    
    // Update interpretation
    updateInterpretation(domainScores, overallScore);
}

function updateDomainScores(scores) {
    const scoreElements = {
        physical: document.getElementById('physicalScore'),
        psychological: document.getElementById('psychologicalScore'),
        social: document.getElementById('socialScore'),
        environment: document.getElementById('environmentScore')
    };
    
    Object.entries(scoreElements).forEach(([domain, element]) => {
        if (element) {
            element.textContent = scores[domain] || 0;
        }
    });
}

function updateTotalScore(score) {
    const totalScoreEl = document.getElementById('totalScore');
    const interpretationEl = document.getElementById('scoreInterpretation');
    
    if (totalScoreEl) {
        totalScoreEl.textContent = score;
    }
    
    if (interpretationEl) {
        const interpretation = getScoreInterpretation(score);
        interpretationEl.textContent = interpretation.label;
        interpretationEl.className = `total-score-interpretation ${interpretation.class}`;
    }
}

function getScoreInterpretation(score) {
    for (const [key, level] of Object.entries(WHOQOL_CONFIG.interpretationLevels)) {
        if (score >= level.min && score <= level.max) {
            return level;
        }
    }
    return WHOQOL_CONFIG.interpretationLevels.very_poor;
}

function updateChart(scores) {
    const canvas = document.getElementById('whoqolChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    
    // Destroy existing chart
    if (whoqolChartInstance) {
        whoqolChartInstance.destroy();
    }
    
    const chartData = {
        labels: ['Físico', 'Psicológico', 'Social', 'Ambiente'],
        datasets: [{
            label: 'Calidad de Vida',
            data: [
                scores.physical || 0,
                scores.psychological || 0,
                scores.social || 0,
                scores.environment || 0
            ],
            backgroundColor: [
                'rgba(239, 68, 68, 0.7)',
                'rgba(245, 158, 11, 0.7)', 
                'rgba(16, 185, 129, 0.7)',
                'rgba(59, 130, 246, 0.7)'
            ],
            borderColor: [
                'rgba(239, 68, 68, 1)',
                'rgba(245, 158, 11, 1)',
                'rgba(16, 185, 129, 1)',
                'rgba(59, 130, 246, 1)'
            ],
            borderWidth: 2
        }]
    };
    
    whoqolChartInstance = new Chart(ctx, {
        type: 'radar',
        data: chartData,
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                r: {
                    angleLines: {
                        display: true
                    },
                    suggestedMin: 0,
                    suggestedMax: 100,
                    ticks: {
                        stepSize: 20
                    }
                }
            },
            plugins: {
                legend: {
                    display: false
                }
            }
        }
    });
}

function updateInterpretation(domainScores, overallScore) {
    const contentEl = document.getElementById('interpretationContent');
    const domainsEl = document.getElementById('interpretationDomains');
    
    if (!contentEl || !domainsEl) return;
    
    const interpretation = getScoreInterpretation(overallScore);
    
    // Update main interpretation
    contentEl.innerHTML = `
        <p>Su puntuación global de calidad de vida es <strong>${overallScore}/100</strong>, 
        lo que indica una calidad de vida <strong>${interpretation.label.toLowerCase()}</strong>.</p>
        <p>Esta evaluación considera cuatro dominios principales del bienestar según la OMS:</p>
    `;
    
    // Update domain interpretations
    const domainHTML = Object.entries(WHOQOL_CONFIG.domains)
        .filter(([key]) => key !== 'general')
        .map(([key, domain]) => {
            const score = domainScores[key] || 0;
            const domainInterpretation = getScoreInterpretation(score);
            
            return `
                <div class="interpretation-domain">
                    <div class="interpretation-domain-title">${domain.label}</div>
                    <div class="interpretation-domain-text">
                        Puntuación: ${score}/100 (${domainInterpretation.label})
                    </div>
                </div>
            `;
        }).join('');
    
    domainsEl.innerHTML = domainHTML;
}

function initializeChart() {
    // Chart will be initialized when results are first calculated
    updateChart({});
}

function initializeSignature() {
    const canvas = document.getElementById('signatureCanvas');
    const clearButton = document.getElementById('clearSignature');
    
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    let isDrawing = false;
    let lastPoint = { x: 0, y: 0 };
    
    function startDrawing(e) {
        isDrawing = true;
        const rect = canvas.getBoundingClientRect();
        lastPoint = {
            x: (e.clientX || e.touches[0].clientX) - rect.left,
            y: (e.clientY || e.touches[0].clientY) - rect.top
        };
    }
    
    function draw(e) {
        if (!isDrawing) return;
        
        const rect = canvas.getBoundingClientRect();
        const currentPoint = {
            x: (e.clientX || e.touches[0].clientX) - rect.left,
            y: (e.clientY || e.touches[0].clientY) - rect.top
        };
        
        ctx.beginPath();
        ctx.moveTo(lastPoint.x, lastPoint.y);
        ctx.lineTo(currentPoint.x, currentPoint.y);
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.stroke();
        
        lastPoint = currentPoint;
    }
    
    function stopDrawing() {
        isDrawing = false;
    }
    
    // Mouse events
    canvas.addEventListener('mousedown', startDrawing);
    canvas.addEventListener('mousemove', draw);
    canvas.addEventListener('mouseup', stopDrawing);
    canvas.addEventListener('mouseout', stopDrawing);
    
    // Touch events
    canvas.addEventListener('touchstart', (e) => {
        e.preventDefault();
        startDrawing(e);
    });
    canvas.addEventListener('touchmove', (e) => {
        e.preventDefault();
        draw(e);
    });
    canvas.addEventListener('touchend', (e) => {
        e.preventDefault();
        stopDrawing();
    });
    
    // Clear button
    if (clearButton) {
        clearButton.addEventListener('click', () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        });
    }
}

function printReport() {
    window.print();
}

function resetForm() {
    if (confirm('¿Está seguro de que desea reiniciar toda la evaluación?')) {
        // Clear all radio buttons
        document.querySelectorAll('input[type="radio"]:checked').forEach(radio => {
            radio.checked = false;
        });
        
        // Clear signature
        const canvas = document.getElementById('signatureCanvas');
        if (canvas) {
            const ctx = canvas.getContext('2d');
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
        
        // Update displays
        updateProgress();
        updateResults();
    }
}

// Theme change handler
document.addEventListener('themechange', () => {
    // Update chart colors for theme
    setTimeout(() => {
        const currentScores = {};
        Object.keys(WHOQOL_CONFIG.domains).forEach(domain => {
            const scoreEl = document.getElementById(`${domain}Score`);
            if (scoreEl) {
                currentScores[domain] = parseInt(scoreEl.textContent) || 0;
            }
        });
        updateChart(currentScores);
    }, 100);
});

// Función para calcular la edad
function calcularEdad(fechaNacimiento) {
    if (!fechaNacimiento) return;
    
    const hoy = new Date();
    const nacimiento = new Date(fechaNacimiento);
    let edad = hoy.getFullYear() - nacimiento.getFullYear();
    const mes = hoy.getMonth() - nacimiento.getMonth();
    
    if (mes < 0 || (mes === 0 && hoy.getDate() < nacimiento.getDate())) {
        edad--;
    }
    
    const edadInput = document.querySelector('input[name="edad"]');
    if (edadInput) {
        edadInput.value = edad;
    }
}

// Variables para reconocimiento de voz
let reconocimiento = null;

// Función para iniciar dictado
function iniciarDictado(idTextarea) {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
        alert('Tu navegador no soporta reconocimiento de voz.');
        return;
    }
    
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    reconocimiento = new SpeechRecognition();
    reconocimiento.lang = 'es-ES'; // Español
    reconocimiento.continuous = false;
    reconocimiento.interimResults = false;
    
    reconocimiento.onresult = function(event) {
        const texto = event.results[0][0].transcript;
        const textarea = document.getElementById(idTextarea);
        if (textarea) {
            textarea.value += (textarea.value ? ' ' : '') + texto;
        }
    };
    
    reconocimiento.onerror = function(event) {
        console.error('Error en reconocimiento de voz:', event.error);
    };
    
    reconocimiento.start();
}

// Función para leer texto en voz alta
function leer(idTextarea) {
    if (!('speechSynthesis' in window)) {
        alert('Tu navegador no soporta síntesis de voz.');
        return;
    }
    
    const textarea = document.getElementById(idTextarea);
    if (!textarea || !textarea.value) {
        alert('No hay texto para leer.');
        return;
    }
    
    const utterance = new SpeechSynthesisUtterance(textarea.value);
    
    const vozSelect = document.getElementById('vozSelect');
    if (vozSelect && vozSelect.value) {
        const voces = speechSynthesis.getVoices();
        const vozSeleccionada = voces.find(voz => voz.name === vozSelect.value);
        if (vozSeleccionada) {
            utterance.voice = vozSeleccionada;
        }
    }
    
    speechSynthesis.speak(utterance);
}

// Inicializar selector de voces
document.addEventListener('DOMContentLoaded', function() {
    // Inicializar voces para síntesis de voz
    if ('speechSynthesis' in window) {
        speechSynthesis.onvoiceschanged = function() {
            const voces = speechSynthesis.getVoices();
            const vozSelect = document.getElementById('vozSelect');
            if (vozSelect) {
                vozSelect.innerHTML = '<option value="">Seleccionar voz...</option>';
                voces.forEach(voz => {
                    if (voz.lang.startsWith('es')) { // Solo voces en español
                        const option = document.createElement('option');
                        option.value = voz.name;
                        option.textContent = voz.name + ' (' + voz.lang + ')';
                        vozSelect.appendChild(option);
                    }
                });
            }
        };
        // Forzar carga de voces
        speechSynthesis.getVoices();
    }
});

// Export configuration for external use
window.WHOQOL_CONFIG = WHOQOL_CONFIG;