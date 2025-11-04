/**
 * HAM-D Demo - Escala de Depresión de Hamilton
 * Versión simplificada y funcional
 * @author Dr. Mauricio Villamandos
 */

// Configuración de la escala
const HAM_D_CONFIG = {
    totalItems: 17,
    maxScore: 52,
    thresholds: { normal: 7, leve: 13, moderado: 18, severo: 22 }
};

// Inicialización
document.addEventListener('DOMContentLoaded', function() {
    console.log('HAM-D iniciado');
    setupEventListeners();
    updateProgress();
});

// Configurar eventos
function setupEventListeners() {
    const calculateBtn = document.getElementById('calculateBtn');
    if (calculateBtn) {
        calculateBtn.addEventListener('click', calculateHAMD);
    }
    
    const radioInputs = document.querySelectorAll('input[type="radio"]');
    radioInputs.forEach(input => {
        input.addEventListener('change', updateProgress);
    });
}

// Cálculo principal
function calculateHAMD() {
    let total = 0;
    
    for (let i = 1; i <= HAM_D_CONFIG.totalItems; i++) {
        const selectedOption = document.querySelector(`input[name="item${i}"]:checked`);
        if (selectedOption) {
            total += parseInt(selectedOption.value);
        }
    }
    
    displayResult(total);
    document.getElementById('result').style.display = 'block';
    document.getElementById('result').scrollIntoView({ behavior: 'smooth' });
}

// Mostrar resultados
function displayResult(score) {
    document.getElementById('totalScore').textContent = score;
    
    const interpretation = getInterpretation(score);
    const interpretationEl = document.getElementById('interpretation');
    interpretationEl.textContent = interpretation.text;
    interpretationEl.className = `interpretation alert ${interpretation.class}`;
    
    const severityBar = document.getElementById('severityBar');
    const percentage = Math.min(100, (score / HAM_D_CONFIG.maxScore) * 100);
    severityBar.style.width = percentage + '%';
    severityBar.className = `progress-bar ${interpretation.barClass}`;
    
    // Actualizar gráfico radial
    updateRadarChart();
}

// Interpretación de resultados
function getInterpretation(score) {
    if (score <= HAM_D_CONFIG.thresholds.normal) {
        return { text: "Normal - Sin depresión significativa", class: "alert-success", barClass: "bg-success" };
    } else if (score <= HAM_D_CONFIG.thresholds.leve) {
        return { text: "Depresión leve", class: "alert-info", barClass: "bg-info" };
    } else if (score <= HAM_D_CONFIG.thresholds.moderado) {
        return { text: "Depresión moderada", class: "alert-warning", barClass: "bg-warning" };
    } else {
        return { text: "Depresión severa", class: "alert-danger", barClass: "bg-danger" };
    }
}

// Barra de progreso
function updateProgress() {
    let answered = 0;
    
    for (let i = 1; i <= HAM_D_CONFIG.totalItems; i++) {
        if (document.querySelector(`input[name="item${i}"]:checked`)) {
            answered++;
        }
    }
    
    const progressContainer = document.querySelector('.progress-container');
    const progressBar = document.getElementById('progressBar');
    const progressText = document.getElementById('progressText');
    
    if (answered > 0) {
        const percentage = (answered / HAM_D_CONFIG.totalItems) * 100;
        progressContainer.style.display = 'block';
        progressBar.style.width = percentage + '%';
        progressText.textContent = `${answered}/${HAM_D_CONFIG.totalItems}`;
        
        progressBar.className = percentage < 50 ? 'progress-bar bg-warning' : 'progress-bar bg-success';
    } else {
        progressContainer.style.display = 'none';
    }
}

// Funciones de utilidad
function exportarAWord() {
    const totalScore = document.getElementById('totalScore').textContent;
    const interpretation = document.getElementById('interpretation').textContent;
    
    let content = `ESCALA DE DEPRESIÓN DE HAMILTON (HAM-D)\n`;
    content += `Dr. Mauricio Villamandos - Especialista en Psiquiatría\n\n`;
    content += `RESULTADO: ${totalScore}/${HAM_D_CONFIG.maxScore} puntos\n`;
    content += `INTERPRETACIÓN: ${interpretation}\n\n`;
    content += `Fecha: ${new Date().toLocaleDateString('es-AR')}`;
    
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `HAM-D_${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    
    alert('Reporte exportado correctamente');
}

function imprimirDocumento() {
    window.print();
}

function guardarDocumento() {
    alert('Evaluación HAM-D guardada');
}

// Variables para el gráfico radial
let radarChart = null;

// Configuración de dominios HAM-D
const HAM_D_DOMAINS = {
    'Humor y Cognición': [1, 2, 17], // Humor depresivo, culpa, insight
    'Sueño': [4, 5, 6], // Insomnio precoz, intermedio, tardío
    'Actividad': [7, 8, 9], // Trabajo, inhibición, agitación
    'Ansiedad': [10, 11], // Ansiedad psíquica y somática  
    'Síntomas Somáticos': [12, 13, 14, 15, 16] // GI, generales, genitales, hipocondría, peso
};

// Función para calcular puntajes por dominio
function calculateDomainScores() {
    const domainScores = {};
    const domainMaxScores = {};
    
    for (const [domain, items] of Object.entries(HAM_D_DOMAINS)) {
        let domainScore = 0;
        let domainMaxScore = 0;
        
        items.forEach(itemNum => {
            const selectedInput = document.querySelector(`input[name="item${itemNum}"]:checked`);
            if (selectedInput) {
                domainScore += parseInt(selectedInput.value);
            }
            
            // Calcular puntaje máximo para este ítem
            const itemInputs = document.querySelectorAll(`input[name="item${itemNum}"]`);
            let itemMaxScore = 0;
            itemInputs.forEach(input => {
                const value = parseInt(input.value);
                if (value > itemMaxScore) itemMaxScore = value;
            });
            domainMaxScore += itemMaxScore;
        });
        
        domainScores[domain] = domainScore;
        domainMaxScores[domain] = domainMaxScore;
    }
    
    return { domainScores, domainMaxScores };
}

// Función para crear/actualizar el gráfico radial
function updateRadarChart() {
    const { domainScores, domainMaxScores } = calculateDomainScores();
    
    // Convertir a porcentajes para mejor visualización
    const data = Object.keys(domainScores).map(domain => {
        const score = domainScores[domain];
        const maxScore = domainMaxScores[domain];
        return maxScore > 0 ? (score / maxScore * 100) : 0;
    });
    const themeColors = getThemeColors();

    const ctx = document.getElementById('radarChart').getContext('2d');
    
    if (radarChart) {
        radarChart.destroy();
    }
    
    radarChart = new Chart(ctx, {
        type: 'radar',
        data: {
            labels: Object.keys(domainScores),
            datasets: [{
                label: 'Severidad por Dominio (%)',
                data: data,
                backgroundColor: themeColors.datasetBackground,
                borderColor: themeColors.datasetBorder,
                borderWidth: 2,
                pointBackgroundColor: themeColors.pointBackground,
                pointBorderColor: themeColors.pointBorder,
                pointHoverBackgroundColor: themeColors.pointHoverBackground,
                pointHoverBorderColor: themeColors.pointHoverBorder,
                pointRadius: 5
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                title: {
                    display: true,
                    text: 'Perfil HAM-D por Dominios',
                    color: themeColors.titleColor,
                    font: {
                        size: 16,
                        weight: 'bold'
                    }
                }
            },
            scales: {
                r: {
                    beginAtZero: true,
                    max: 100,
                    ticks: {
                        stepSize: 20,
                        color: themeColors.tickColor,
                        backdropColor: 'transparent'
                    },
                    grid: {
                        color: themeColors.gridColor
                    },
                    angleLines: {
                        color: themeColors.gridColor
                    },
                    pointLabels: {
                        color: themeColors.labelColor,
                        font: {
                            size: 12,
                            weight: '500'
                        }
                    }
                }
            }
        }
    });
}

function getThemeColors() {
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';

    if (isLight) {
        return {
            datasetBackground: 'rgba(54, 162, 235, 0.2)',
            datasetBorder: 'rgba(54, 162, 235, 0.85)',
            pointBackground: 'rgba(54, 162, 235, 1)',
            pointBorder: '#ffffff',
            pointHoverBackground: '#ffffff',
            pointHoverBorder: 'rgba(54, 162, 235, 1)',
            tickColor: 'rgba(33, 37, 41, 0.6)',
            gridColor: 'rgba(33, 37, 41, 0.12)',
            labelColor: 'rgba(33, 37, 41, 0.8)',
            titleColor: 'rgba(33, 37, 41, 0.85)'
        };
    }

    return {
        datasetBackground: 'rgba(255, 99, 132, 0.2)',
        datasetBorder: 'rgba(255, 99, 132, 1)',
        pointBackground: 'rgba(255, 99, 132, 1)',
        pointBorder: '#ffffff',
        pointHoverBackground: '#ffffff',
        pointHoverBorder: 'rgba(255, 99, 132, 1)',
        tickColor: 'rgba(255, 255, 255, 0.6)',
        gridColor: 'rgba(255, 255, 255, 0.1)',
        labelColor: 'rgba(255, 255, 255, 0.8)',
        titleColor: 'rgba(255, 255, 255, 0.85)'
    };
}

function refreshRadarChartTheme() {
    if (!radarChart) return;

    const colors = getThemeColors();
    const dataset = radarChart.data.datasets[0];

    dataset.backgroundColor = colors.datasetBackground;
    dataset.borderColor = colors.datasetBorder;
    dataset.pointBackgroundColor = colors.pointBackground;
    dataset.pointBorderColor = colors.pointBorder;
    dataset.pointHoverBackgroundColor = colors.pointHoverBackground;
    dataset.pointHoverBorderColor = colors.pointHoverBorder;

    const radarOptions = radarChart.options.scales.r;
    radarOptions.ticks.color = colors.tickColor;
    radarOptions.grid.color = colors.gridColor;
    radarOptions.angleLines.color = colors.gridColor;
    radarOptions.pointLabels.color = colors.labelColor;

    radarChart.options.plugins.title.color = colors.titleColor;

    radarChart.update('none');
}

document.addEventListener('themechange', () => {
    refreshRadarChartTheme();
});
