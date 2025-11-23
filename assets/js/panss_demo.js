/**
 * PANSS Demo - Positive and Negative Syndrome Scale
 * Interactive Assessment Tool with Modern UI
 * Author: Dr. Mauricio Villamandos - Psi.Co.Di.Na.M.& C.
 */

const PANSS_CONFIG = {
    totalItems: 30,
    scales: {
        positive: {
            label: 'Síntomas Positivos',
            items: ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7'],
            max: 49,
            color: '#dc3545'
        },
        negative: {
            label: 'Síntomas Negativos', 
            items: ['N1', 'N2', 'N3', 'N4', 'N5', 'N6', 'N7'],
            max: 49,
            color: '#6c757d'
        },
        general: {
            label: 'Psicopatología General',
            items: ['G1', 'G2', 'G3', 'G4', 'G5', 'G6', 'G7', 'G8', 'G9', 'G10', 'G11', 'G12', 'G13', 'G14', 'G15', 'G16'],
            max: 112,
            color: '#0d6efd'
        }
    },
    compositeScores: {
        cognition: {
            label: 'Componente Cognitivo',
            items: ['P2', 'N5', 'G11'],
            formula: 'mean'
        },
        hostility: {
            label: 'Componente Hostilidad',
            items: ['P7', 'G8', 'G14'],
            formula: 'mean'
        },
        depression: {
            label: 'Componente Depresión',
            items: ['G2', 'G3', 'G6'],
            formula: 'mean'
        }
    },
    interpretationLevels: {
        minimal: { min: 1, max: 2, label: 'Mínimo/Ausente', class: 'minimal' },
        mild: { min: 3, max: 3, label: 'Leve', class: 'mild' },
        moderate: { min: 4, max: 4, label: 'Moderado', class: 'moderate' },
        moderate_severe: { min: 5, max: 5, label: 'Moderado-Severo', class: 'moderate-severe' },
        severe: { min: 6, max: 6, label: 'Severo', class: 'severe' },
        extreme: { min: 7, max: 7, label: 'Extremo', class: 'extreme' }
    }
};

let panssChartInstance = null;

// Item definitions for PANSS scale
const PANSS_ITEMS = {
    // Positive Scale
    'P1': {
        name: 'Delirios',
        definition: 'Creencias basadas en inferencias incorrectas sobre la realidad externa que son firmemente sostenidas a pesar de lo que casi todo el mundo cree y de lo que constituye una prueba incontrovertible en sentido contrario.'
    },
    'P2': {
        name: 'Desorganización conceptual',
        definition: 'Proceso de pensamiento desorganizado caracterizado por la ruptura en la secuencia dirigida a una meta de ideas.'
    },
    'P3': {
        name: 'Comportamiento alucinatorio',
        definition: 'Informes verbales o conducta que sugiere percepciones que no son generadas por estímulos externos.'
    },
    'P4': {
        name: 'Excitación',
        definition: 'Hiperactividad que se refleja en conducta motora acelerada, mayor reactividad a estímulos, hipervigilancia o labilidad del humor.'
    },
    'P5': {
        name: 'Megalomanía',
        definition: 'Exagerada autoestima y convicciones no realistas de superioridad, incluyendo delirios de grandeza.'
    },
    'P6': {
        name: 'Suspicacia/perjuicio',
        definition: 'Ideas de referencia no realistas, que van desde la desconfianza hasta los delirios de persecución.'
    },
    'P7': {
        name: 'Hostilidad',
        definition: 'Manifestaciones verbales y no verbales de ira y resentimiento, incluyendo sarcasmo, conducta argumentativa, gruñidos y agresividad física.'
    },
    
    // Negative Scale
    'N1': {
        name: 'Embotamiento afectivo',
        definition: 'Disminución en la responsividad emocional caracterizada por una reducción en la expresión facial, modulación de la voz y gestos comunicativos.'
    },
    'N2': {
        name: 'Retraimiento emocional',
        definition: 'Falta de interés en, involucramiento con y compromiso afectivo hacia los eventos de la vida.'
    },
    'N3': {
        name: 'Contacto pobre',
        definition: 'Falta de compromiso interpersonal asociada con un distanciamiento psicológico pasivo y aparente.'
    },
    'N4': {
        name: 'Retraimiento social pasivo/apático',
        definition: 'Disminución en el interés social y la iniciativa debido a pasividad, apatía, anergía o abulia.'
    },
    'N5': {
        name: 'Dificultad en el pensamiento abstracto',
        definition: 'Deterioro en el uso del pensamiento abstracto-simbólico, evidenciado por dificultades en la clasificación, formación de conceptos generales y procedimientos de resolución de problemas.'
    },
    'N6': {
        name: 'Falta de espontaneidad y fluidez en la conversación',
        definition: 'Reducción en el flujo normal de comunicación asociada con apatía, abulia, pensamiento defensivo o deterioro cognitivo.'
    },
    'N7': {
        name: 'Pensamiento estereotipado',
        definition: 'Disminución en la fluidez, espontaneidad y flexibilidad del pensamiento, evidenciado por contenido rígido, repetitivo o estéril.'
    },
    
    // General Psychopathology Scale
    'G1': {
        name: 'Preocupación somática',
        definition: 'Quejas físicas o creencias sobre enfermedades o disfunciones corporales.'
    },
    'G2': {
        name: 'Ansiedad',
        definition: 'Experiencia subjetiva de nerviosismo, preocupación, aprensión o inquietud.'
    },
    'G3': {
        name: 'Sentimientos de culpabilidad',
        definition: 'Sentimientos de remordimiento o auto-reproche por errores reales o imaginarios del pasado.'
    },
    'G4': {
        name: 'Tensión',
        definition: 'Manifestaciones físicas de miedo, ansiedad y agitación.'
    },
    'G5': {
        name: 'Manierismos y posturas',
        definition: 'Movimientos anormales involuntarios, incluyendo tics, temblores, manierismos o posturas.'
    },
    'G6': {
        name: 'Depresión',
        definition: 'Sentimientos de tristeza, desaliento, desesperanza y pesimismo.'
    },
    'G7': {
        name: 'Retardo motor',
        definition: 'Reducción en la actividad motora que se refleja en enlentecimiento o disminución de movimientos y habla.'
    },
    'G8': {
        name: 'Falta de cooperación',
        definition: 'Resistencia activa, rechazo a cooperar o renuencia a acceder con el entrevistador y el proceso de evaluación.'
    },
    'G9': {
        name: 'Contenido inusual del pensamiento',
        definition: 'Procesos de pensamiento caracterizados por ideas extrañas, fantásticas o bizarras.'
    },
    'G10': {
        name: 'Desorientación',
        definition: 'Confusión o falta de orientación apropiada con respecto a persona, lugar o tiempo.'
    },
    'G11': {
        name: 'Atención deficiente',
        definition: 'Falta en la atención focalizada caracterizada por pobre concentración, distraibilidad y dificultad para dirigir la atención.'
    },
    'G12': {
        name: 'Falta de juicio e insight',
        definition: 'Deterioro en la conciencia de la condición y situación de uno mismo.'
    },
    'G13': {
        name: 'Trastornos de la volición',
        definition: 'Deterioro en la iniciación, sostenimiento y control de los propios pensamientos, conducta, movimientos y habla.'
    },
    'G14': {
        name: 'Control deficiente de impulsos',
        definition: 'Trastorno en la regulación y control de los impulsos.'
    },
    'G15': {
        name: 'Preocupación',
        definition: 'Absorción cognitiva con pensamientos e ideas internamente generados.'
    },
    'G16': {
        name: 'Evitación social activa',
        definition: 'Esquivar activamente la interacción social debido a miedo, hostilidad o desconfianza.'
    }
};

// Event listeners setup
document.addEventListener('DOMContentLoaded', () => {
    initializePANSS();
    
    // Set current date
    const dateInput = document.getElementById('patientDate');
    if (dateInput) {
        dateInput.value = new Date().toISOString().split('T')[0];
    }
});

function initializePANSS() {
    // Add event listeners to all radio buttons
    const radioButtons = document.querySelectorAll('input[type="radio"][name^="item"]');
    radioButtons.forEach(radio => {
        radio.addEventListener('change', (e) => {
            updateItemSelection(e.target);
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
    
    // Initialize chart
    initializeChart();
    
    // Update initial state
    updateProgress();
    updateResults();
}

function updateItemSelection(selectedRadio) {
    // Remove selected class from all options in the same item group
    const itemName = selectedRadio.name;
    const allOptionsInGroup = document.querySelectorAll(`input[name="${itemName}"]`);
    
    allOptionsInGroup.forEach(radio => {
        const ratingLabel = radio.nextElementSibling;
        if (ratingLabel) {
            ratingLabel.classList.remove('selected');
        }
    });
    
    // Add selected class to the chosen option
    const selectedLabel = selectedRadio.nextElementSibling;
    if (selectedLabel) {
        selectedLabel.classList.add('selected');
    }
    
    // Update item score display
    const itemContainer = selectedRadio.closest('.panss-item');
    const scoreDisplay = itemContainer.querySelector('.panss-item-score');
    if (scoreDisplay) {
        scoreDisplay.textContent = selectedRadio.value;
    }
}

function updateProgress() {
    const totalItems = PANSS_CONFIG.totalItems;
    const completedItems = document.querySelectorAll('input[type="radio"]:checked').length;
    const pendingItems = totalItems - completedItems;
    
    // Update counters
    const answeredCount = document.getElementById('answeredCount');
    const pendingCount = document.getElementById('pendingCount');
    const progressText = document.getElementById('progressText');
    const progressBar = document.getElementById('progressBar');
    
    if (answeredCount) {
        answeredCount.textContent = `${completedItems} ítems evaluados`;
    }
    
    if (pendingCount) {
        pendingCount.textContent = `${pendingItems} pendientes`;
    }
    
    if (progressText) {
        progressText.textContent = `${completedItems}/${totalItems}`;
    }
    
    if (progressBar) {
        const percentage = (completedItems / totalItems) * 100;
        progressBar.style.width = `${percentage}%`;
        progressBar.setAttribute('aria-valuenow', completedItems);
    }
}

function updateResults() {
    const scores = calculateScores();
    
    // Update subscale scores
    Object.keys(PANSS_CONFIG.scales).forEach(scale => {
        const scoreElement = document.getElementById(`${scale}Score`);
        if (scoreElement) {
            scoreElement.textContent = scores[scale] || 0;
        }
    });
    
    // Update total score
    const totalScore = scores.positive + scores.negative + scores.general;
    const totalScoreElement = document.getElementById('totalScore');
    if (totalScoreElement) {
        totalScoreElement.textContent = totalScore;
    }
    
    // Update interpretation
    updateInterpretation(scores, totalScore);
    
    // Update chart
    updateChart(scores);
}

function calculateScores() {
    const scores = {
        positive: 0,
        negative: 0,
        general: 0
    };
    
    // Calculate positive symptoms score
    PANSS_CONFIG.scales.positive.items.forEach(item => {
        const radio = document.querySelector(`input[name="item${item}"]:checked`);
        if (radio) {
            scores.positive += parseInt(radio.value);
        }
    });
    
    // Calculate negative symptoms score  
    PANSS_CONFIG.scales.negative.items.forEach(item => {
        const radio = document.querySelector(`input[name="item${item}"]:checked`);
        if (radio) {
            scores.negative += parseInt(radio.value);
        }
    });
    
    // Calculate general psychopathology score
    PANSS_CONFIG.scales.general.items.forEach(item => {
        const radio = document.querySelector(`input[name="item${item}"]:checked`);
        if (radio) {
            scores.general += parseInt(radio.value);
        }
    });
    
    return scores;
}

function updateInterpretation(scores, totalScore) {
    const interpretationElement = document.getElementById('scoreInterpretation');
    if (!interpretationElement) return;
    
    if (totalScore === 0) {
        interpretationElement.textContent = 'Complete la evaluación';
        return;
    }
    
    let interpretation = '';
    
    // Interpretation based on total score
    if (totalScore >= 95) {
        interpretation = 'Síntomas severos';
    } else if (totalScore >= 75) {
        interpretation = 'Síntomas moderados a severos';
    } else if (totalScore >= 58) {
        interpretation = 'Síntomas moderados';
    } else if (totalScore >= 30) {
        interpretation = 'Síntomas leves';
    } else {
        interpretation = 'Síntomas mínimos';
    }
    
    interpretationElement.textContent = interpretation;
}

function initializeChart() {
    const ctx = document.getElementById('panssChart');
    if (!ctx) {
        console.log('Chart canvas not found');
        return;
    }
    
    // Check if chart already exists and destroy it
    const existingChart = Chart.getChart(ctx);
    if (existingChart) {
        console.log('Destroying existing chart');
        existingChart.destroy();
    }
    
    // Create bar chart for PANSS subscales
    panssChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Síntomas Positivos', 'Síntomas Negativos', 'Psicopatología General'],
            datasets: [{
                label: 'Puntuaciones PANSS',
                data: [0, 0, 0],
                backgroundColor: [
                    'rgba(220, 53, 69, 0.7)',   // Red for Positive
                    'rgba(108, 117, 125, 0.7)', // Gray for Negative  
                    'rgba(13, 110, 253, 0.7)'   // Blue for General
                ],
                borderColor: [
                    'rgba(220, 53, 69, 1)',
                    'rgba(108, 117, 125, 1)',
                    'rgba(13, 110, 253, 1)'
                ],
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    max: 120,
                    ticks: {
                        stepSize: 20
                    },
                    title: {
                        display: true,
                        text: 'Puntuación'
                    }
                },
                x: {
                    title: {
                        display: true,
                        text: 'Subescalas PANSS'
                    }
                }
            },
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const scales = ['Positivos', 'Negativos', 'General'];
                            const ranges = ['(7-49)', '(7-49)', '(16-112)'];
                            return scales[context.dataIndex] + ': ' + context.parsed.y + ' ' + ranges[context.dataIndex];
                        }
                    }
                }
            }
        }
    });
    
    // Store chart instance globally for updates
    window.panssChartInstance = panssChartInstance;
    console.log('PANSS Chart initialized successfully');
}

function updateChart(scores) {
    // Try both global instances
    let chartInstance = window.panssChartInstance || panssChartInstance;
    
    if (!chartInstance) {
        console.log('Chart instance not found, attempting to get from canvas');
        
        // Try to get chart from canvas if it exists
        const ctx = document.getElementById('panssChart');
        if (ctx && typeof Chart !== 'undefined') {
            // Chart might exist but not be stored properly
            try {
                const existingChart = Chart.getChart(ctx);
                if (existingChart) {
                    window.panssChartInstance = existingChart;
                    panssChartInstance = existingChart;
                    chartInstance = existingChart;
                    console.log('Found existing chart instance');
                }
            } catch (e) {
                console.log('No existing chart found');
            }
        }
        
        if (!chartInstance) {
            console.log('Chart still not available, skipping update');
            return;
        }
    }
    
    // Update chart with subscale totals
    const chartData = [
        scores.positive || 0,
        scores.negative || 0, 
        scores.general || 0
    ];
    
    console.log('Updating chart with data:', chartData);
    
    try {
        // Ensure chart is valid before updating
        if (chartInstance && chartInstance.data && chartInstance.data.datasets) {
            chartInstance.data.datasets[0].data = chartData;
            chartInstance.update('none'); // Use 'none' for no animation to improve performance
            console.log('Chart updated successfully');
        } else {
            console.warn('Chart instance is invalid');
        }
    } catch (error) {
        console.error('Error updating chart:', error);
        // Try to reinitialize chart if update fails
        window.panssChartInstance = null;
        panssChartInstance = null;
    }
}

function printReport() {
    // Create print-friendly content
    const patientName = document.getElementById('patientName')?.value || 'No especificado';
    const patientAge = document.getElementById('patientAge')?.value || 'No especificado';
    const patientDate = document.getElementById('patientDate')?.value || 'No especificado';
    const patientDiagnosis = document.getElementById('patientDiagnosis')?.value || 'No especificado';
    
    const scores = calculateScores();
    const totalScore = scores.positive + scores.negative + scores.general;
    
    // Open print window
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Reporte PANSS - ${patientName}</title>
            <style>
                body { font-family: Arial, sans-serif; margin: 20px; }
                .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 20px; margin-bottom: 20px; }
                .patient-info { margin-bottom: 20px; }
                .scores { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; margin-bottom: 20px; }
                .score-box { border: 1px solid #ccc; padding: 15px; text-align: center; }
                .score-value { font-size: 24px; font-weight: bold; color: #dc3545; }
                .items-summary { margin-top: 20px; }
                .scale-section { margin-bottom: 15px; }
                .scale-title { font-weight: bold; color: #333; border-bottom: 1px solid #ccc; padding-bottom: 5px; }
            </style>
        </head>
        <body>
            <div class="header">
                <h1>Escala PANSS - Reporte de Evaluación</h1>
                <p><strong>Psi.Co.Di.Na.M.& C. - Dr. Mauricio Villamandos</strong></p>
            </div>
            
            <div class="patient-info">
                <h3>Información del Paciente</h3>
                <p><strong>Nombre:</strong> ${patientName}</p>
                <p><strong>Edad:</strong> ${patientAge} años</p>
                <p><strong>Fecha de evaluación:</strong> ${patientDate}</p>
                <p><strong>Diagnóstico:</strong> ${patientDiagnosis}</p>
            </div>
            
            <div class="scores">
                <div class="score-box">
                    <div class="score-value">${scores.positive}</div>
                    <div>Síntomas Positivos (máx: 49)</div>
                </div>
                <div class="score-box">
                    <div class="score-value">${scores.negative}</div>
                    <div>Síntomas Negativos (máx: 49)</div>
                </div>
                <div class="score-box">
                    <div class="score-value">${scores.general}</div>
                    <div>Psicopatología General (máx: 112)</div>
                </div>
                <div class="score-box">
                    <div class="score-value">${totalScore}</div>
                    <div>Puntuación Total (máx: 210)</div>
                </div>
            </div>
            
            <div class="items-summary">
                <h3>Resumen de Ítems Evaluados</h3>
                ${generateItemsSummary()}
            </div>
            
            <div style="margin-top: 30px; text-align: center; font-size: 12px; color: #666;">
                <p>Reporte generado el ${new Date().toLocaleString('es-ES')}</p>
                <p>PANSS - Positive and Negative Syndrome Scale</p>
            </div>
        </body>
        </html>
    `);
    
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
}

function generateItemsSummary() {
    let summary = '';
    
    Object.keys(PANSS_CONFIG.scales).forEach(scale => {
        const scaleConfig = PANSS_CONFIG.scales[scale];
        summary += `<div class="scale-section">`;
        summary += `<div class="scale-title">${scaleConfig.label}</div>`;
        
        scaleConfig.items.forEach(item => {
            const radio = document.querySelector(`input[name="item${item}"]:checked`);
            const score = radio ? radio.value : 'No evaluado';
            const itemDef = PANSS_ITEMS[item];
            summary += `<p><strong>${item} - ${itemDef.name}:</strong> ${score}</p>`;
        });
        
        summary += `</div>`;
    });
    
    return summary;
}

function resetForm() {
    if (confirm('¿Está seguro de que desea reiniciar toda la evaluación PANSS?')) {
        // Clear all radio buttons
        document.querySelectorAll('input[type="radio"]:checked').forEach(radio => {
            radio.checked = false;
        });
        
        // Clear patient data
        document.querySelectorAll('.patient-info input').forEach(input => {
            if (input.type !== 'date') {
                input.value = '';
            }
        });
        
        // Reset item scores display
        document.querySelectorAll('.panss-item-score').forEach(score => {
            score.textContent = '0';
        });
        
        // Update displays
        updateProgress();
        updateResults();
    }
}

// Theme change handler
document.addEventListener('themechange', () => {
    // Update chart colors for theme
    setTimeout(() => {
        if (panssChartInstance) {
            const scores = calculateScores();
            updateChart(scores);
        }
    }, 100);
});

// Export configuration for external use
window.PANSS_CONFIG = PANSS_CONFIG;
window.PANSS_ITEMS = PANSS_ITEMS;

// Enhanced event listeners for real-time updates
document.addEventListener('DOMContentLoaded', function() {
    console.log('PANSS Demo JavaScript initialized');
    
    // Prevent multiple initializations
    if (window.panssJSInitialized) {
        console.log('PANSS JS already initialized, skipping');
        return;
    }
    window.panssJSInitialized = true;
    
    // Add event listeners to all radio buttons for real-time updates
    const radioButtons = document.querySelectorAll('input[type="radio"][name^="item"]');
    console.log('Found radio buttons:', radioButtons.length);
    
    radioButtons.forEach((radio, index) => {
        radio.addEventListener('change', function() {
            console.log(`Radio changed: ${this.name} = ${this.value}`);
            
            // Update individual item score display
            updateItemScore(this);
            
            // Calculate and update all scores
            const scores = calculateScores();
            console.log('New scores:', scores);
            
            // Update chart
            updateChart(scores);
            
            // Update summary display
            updateSummaryDisplay(scores);
            
            // Add visual feedback
            const item = this.closest('.panss-item');
            if (item) {
                item.classList.add('active');
                setTimeout(() => item.classList.remove('active'), 1000);
            }
        });
    });
    
    // Initial calculation and chart update with delay to ensure chart is ready
    setTimeout(() => {
        console.log('Running initial calculations...');
        const initialScores = calculateScores();
        console.log('Initial scores calculated:', initialScores);
        updateChart(initialScores);
        updateSummaryDisplay(initialScores);
        updateProgressBar();
    }, 1000); // Increased delay to ensure chart is fully initialized
    
    // Add event listeners for sidebar buttons
    const sidebarPrintButton = document.getElementById('sidebarPrintButton');
    const sidebarResetButton = document.getElementById('sidebarResetButton');
    const mainPrintButton = document.getElementById('printButton');
    const mainResetButton = document.getElementById('resetButton');
    
    if (sidebarPrintButton && mainPrintButton) {
        sidebarPrintButton.addEventListener('click', () => mainPrintButton.click());
    }
    
    if (sidebarResetButton && mainResetButton) {
        sidebarResetButton.addEventListener('click', () => mainResetButton.click());
    }
});

// Update individual item score display
function updateItemScore(radioElement) {
    const itemContainer = radioElement.closest('.panss-item');
    if (itemContainer) {
        const scoreDisplay = itemContainer.querySelector('.panss-item-score, .item-compact-score');
        if (scoreDisplay) {
            scoreDisplay.textContent = radioElement.value;
            
            // Add animation
            scoreDisplay.style.transform = 'scale(1.2)';
            scoreDisplay.style.color = '#fff';
            setTimeout(() => {
                scoreDisplay.style.transform = 'scale(1)';
            }, 200);
        }
    }
}

// Update summary display
function updateSummaryDisplay(scores) {
    // Update scale scores in header
    const positiveScore = document.getElementById('positiveScore');
    const negativeScore = document.getElementById('negativeScore');
    const generalScore = document.getElementById('generalScore');
    
    if (positiveScore) positiveScore.textContent = scores.positive || 0;
    if (negativeScore) negativeScore.textContent = scores.negative || 0;
    if (generalScore) generalScore.textContent = scores.general || 0;
    
    // Update sidebar scores
    const sidebarPositive = document.getElementById('sidebarPositiveScore');
    const sidebarNegative = document.getElementById('sidebarNegativeScore');
    const sidebarGeneral = document.getElementById('sidebarGeneralScore');
    const sidebarTotal = document.getElementById('sidebarTotalScore');
    
    if (sidebarPositive) sidebarPositive.textContent = scores.positive || 0;
    if (sidebarNegative) sidebarNegative.textContent = scores.negative || 0;
    if (sidebarGeneral) sidebarGeneral.textContent = scores.general || 0;
    
    const totalScore = (scores.positive || 0) + (scores.negative || 0) + (scores.general || 0);
    if (sidebarTotal) sidebarTotal.textContent = totalScore;
    
    // Update progress bar
    updateProgressBar();
    
    // Update results section if exists
    const resultsSection = document.querySelector('.results-summary');
    if (resultsSection) {
        // Update individual subscale displays
        const positiveDisplay = resultsSection.querySelector('.positive-subscore');
        const negativeDisplay = resultsSection.querySelector('.negative-subscore');
        const generalDisplay = resultsSection.querySelector('.general-subscore');
        
        if (positiveDisplay) positiveDisplay.textContent = scores.positive || 0;
        if (negativeDisplay) negativeDisplay.textContent = scores.negative || 0;
        if (generalDisplay) generalDisplay.textContent = scores.general || 0;
    }
}

// Update progress bar function
function updateProgressBar() {
    const totalItems = 30; // 30 items in PANSS
    const completedRadios = document.querySelectorAll('input[type="radio"][name^="item"]:checked');
    const completedCount = completedRadios.length;
    const percentage = Math.round((completedCount / totalItems) * 100);
    
    // Update progress bar
    const progressFill = document.getElementById('progressFill');
    const progressPercentage = document.getElementById('progressPercentage');
    const completedItems = document.getElementById('completedItems');
    
    if (progressFill) {
        progressFill.style.width = percentage + '%';
        progressFill.style.background = getProgressGradient(percentage);
    }
    
    if (progressPercentage) {
        progressPercentage.textContent = percentage + '%';
    }
    
    if (completedItems) {
        completedItems.textContent = completedCount;
    }
    
    // Update progress color based on completion
    if (progressPercentage) {
        if (percentage < 30) {
            progressPercentage.style.color = '#dc3545'; // Red
        } else if (percentage < 70) {
            progressPercentage.style.color = '#fd7e14'; // Orange
        } else if (percentage < 100) {
            progressPercentage.style.color = '#20c997'; // Teal
        } else {
            progressPercentage.style.color = '#28a745'; // Green
        }
    }
}

// Get progress gradient based on percentage
function getProgressGradient(percentage) {
    if (percentage < 30) {
        return 'linear-gradient(90deg, #dc3545, #fd7e14)';
    } else if (percentage < 70) {
        return 'linear-gradient(90deg, #fd7e14, #ffc107)';
    } else if (percentage < 100) {
        return 'linear-gradient(90deg, #ffc107, #20c997)';
    } else {
        return 'linear-gradient(90deg, #20c997, #28a745)';
    }
}

/* ==========================================================================
   HCPE Form Functions - DATOS GENERALES Section
   ========================================================================== */

// Función para calcular la edad automáticamente
function calcularEdad(fechaNacimiento) {
    if (!fechaNacimiento) return;
    
    const hoy = new Date();
    const nacimiento = new Date(fechaNacimiento);
    
    let edad = hoy.getFullYear() - nacimiento.getFullYear();
    const mes = hoy.getMonth() - nacimiento.getMonth();
    
    if (mes < 0 || (mes === 0 && hoy.getDate() < nacimiento.getDate())) {
        edad--;
    }
    
    // Actualizar el campo de edad
    const campoEdad = document.querySelector('input[name="edad"]');
    if (campoEdad) {
        campoEdad.value = edad;
    }
}

// Variables globales para el reconocimiento de voz
let reconocimiento = null;
let sintetizador = null;

// Función para iniciar dictado
function iniciarDictado(elementoId) {
    const elemento = document.getElementById(elementoId);
    if (!elemento) return;
    
    // Verificar si el navegador soporta reconocimiento de voz
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
        alert('Lo siento, tu navegador no soporta reconocimiento de voz.');
        return;
    }
    
    // Crear instancia de reconocimiento
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    reconocimiento = new SpeechRecognition();
    
    // Configurar reconocimiento
    reconocimiento.lang = 'es-ES'; // Español de España
    reconocimiento.continuous = false;
    reconocimiento.interimResults = false;
    reconocimiento.maxAlternatives = 1;
    
    // Evento cuando se obtiene resultado
    reconocimiento.onresult = function(event) {
        const resultado = event.results[0][0].transcript;
        elemento.value += (elemento.value ? ' ' : '') + resultado;
        
        // Mostrar feedback visual
        mostrarFeedbackDictado(elementoId, 'Dictado completado');
    };
    
    // Evento de error
    reconocimiento.onerror = function(event) {
        console.error('Error en reconocimiento de voz:', event.error);
        mostrarFeedbackDictado(elementoId, 'Error en dictado', true);
    };
    
    // Evento cuando termina
    reconocimiento.onend = function() {
        mostrarFeedbackDictado(elementoId, 'Dictado terminado');
    };
    
    // Iniciar reconocimiento
    try {
        reconocimiento.start();
        mostrarFeedbackDictado(elementoId, 'Escuchando...');
    } catch (error) {
        console.error('Error al iniciar reconocimiento:', error);
        mostrarFeedbackDictado(elementoId, 'Error al iniciar dictado', true);
    }
}

// Función para leer texto en voz alta
function leer(elementoId) {
    const elemento = document.getElementById(elementoId);
    if (!elemento || !elemento.value.trim()) {
        alert('No hay texto para leer.');
        return;
    }
    
    // Verificar si el navegador soporta síntesis de voz
    if (!('speechSynthesis' in window)) {
        alert('Lo siento, tu navegador no soporta síntesis de voz.');
        return;
    }
    
    // Detener síntesis anterior si existe
    if (sintetizador) {
        speechSynthesis.cancel();
    }
    
    // Crear instancia de síntesis
    sintetizador = new SpeechSynthesisUtterance(elemento.value);
    
    // Configurar voz en español
    const voces = speechSynthesis.getVoices();
    const vozEspanol = voces.find(voz => voz.lang.startsWith('es'));
    
    if (vozEspanol) {
        sintetizador.voice = vozEspanol;
    }
    
    sintetizador.lang = 'es-ES';
    sintetizador.rate = 0.9; // Velocidad ligeramente más lenta
    sintetizador.pitch = 1; // Tono normal
    sintetizador.volume = 0.8; // Volumen ligeramente reducido
    
    // Eventos
    sintetizador.onstart = function() {
        mostrarFeedbackLectura(elementoId, 'Leyendo...');
    };
    
    sintetizador.onend = function() {
        mostrarFeedbackLectura(elementoId, 'Lectura completada');
    };
    
    sintetizador.onerror = function(event) {
        console.error('Error en síntesis de voz:', event.error);
        mostrarFeedbackLectura(elementoId, 'Error en lectura', true);
    };
    
    // Iniciar síntesis
    speechSynthesis.speak(sintetizador);
}

// Función para mostrar feedback visual del dictado
function mostrarFeedbackDictado(elementoId, mensaje, esError = false) {
    const elemento = document.getElementById(elementoId);
    if (!elemento) return;
    
    // Crear o actualizar elemento de feedback
    let feedback = elemento.parentNode.querySelector('.dictado-feedback');
    if (!feedback) {
        feedback = document.createElement('small');
        feedback.className = 'dictado-feedback';
        elemento.parentNode.appendChild(feedback);
    }
    
    feedback.textContent = mensaje;
    feedback.className = `dictado-feedback ${esError ? 'text-danger' : 'text-success'}`;
    
    // Remover feedback después de 3 segundos
    setTimeout(() => {
        if (feedback.parentNode) {
            feedback.remove();
        }
    }, 3000);
}

// Función para mostrar feedback visual de la lectura
function mostrarFeedbackLectura(elementoId, mensaje, esError = false) {
    const elemento = document.getElementById(elementoId);
    if (!elemento) return;
    
    // Crear o actualizar elemento de feedback
    let feedback = elemento.parentNode.querySelector('.lectura-feedback');
    if (!feedback) {
        feedback = document.createElement('small');
        feedback.className = 'lectura-feedback';
        elemento.parentNode.appendChild(feedback);
    }
    
    feedback.textContent = mensaje;
    feedback.className = `lectura-feedback ${esError ? 'text-danger' : 'text-success'}`;
    
    // Remover feedback después de 3 segundos
    setTimeout(() => {
        if (feedback.parentNode) {
            feedback.remove();
        }
    }, 3000);
}

// Función para poblar el selector de voces
function poblarVoces() {
    const selectorVoces = document.getElementById('vozSelect');
    if (!selectorVoces) return;
    
    // Limpiar opciones existentes
    selectorVoces.innerHTML = '<option value="">Seleccionar voz...</option>';
    
    // Obtener voces disponibles
    const voces = speechSynthesis.getVoices();
    
    // Filtrar voces en español
    const vocesEspanol = voces.filter(voz => voz.lang.startsWith('es'));
    
    // Agregar voces al selector
    vocesEspanol.forEach((voz, index) => {
        const opcion = document.createElement('option');
        opcion.value = index;
        opcion.textContent = `${voz.name} (${voz.lang})`;
        selectorVoces.appendChild(opcion);
    });
    
    // Evento para cambiar voz seleccionada
    selectorVoces.addEventListener('change', function() {
        if (this.value !== '' && sintetizador) {
            const voces = speechSynthesis.getVoices();
            sintetizador.voice = voces[parseInt(this.value)];
        }
    });
}

// Inicializar voces cuando estén disponibles
if ('speechSynthesis' in window) {
    speechSynthesis.onvoiceschanged = poblarVoces;
    // También intentar poblar inmediatamente
    setTimeout(poblarVoces, 100);
}

// Inicializar event listeners para DATOS GENERALES
document.addEventListener('DOMContentLoaded', function() {
    // Event listener para fecha de nacimiento
    const fechaNacimientoInput = document.getElementById('fechaNacimiento');
    if (fechaNacimientoInput) {
        fechaNacimientoInput.addEventListener('change', function() {
            calcularEdad(this.value);
        });
    }
    
    // Event listeners para botones de dictado y lectura
    const btnDictar = document.getElementById('btnDictarObservaciones');
    if (btnDictar) {
        btnDictar.addEventListener('click', function() {
            const target = this.getAttribute('data-target');
            iniciarDictado(target);
        });
    }
    
    const btnLeer = document.getElementById('btnLeerObservaciones');
    if (btnLeer) {
        btnLeer.addEventListener('click', function() {
            const target = this.getAttribute('data-target');
            leer(target);
        });
    }
});