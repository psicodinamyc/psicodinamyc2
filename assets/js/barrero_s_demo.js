// Escala de Evaluacion de Riesgo de Suicidio - Barrero y Cols
// Version simplificada sin funciones de voz

const riskScoring = {
    // Datos demográficos
    sexo: { masculino: 0, femenino: 0 }, // No hay puntuación diferencial por sexo en Barrero
    
    // Preguntas de la escala
    q1: { "0": 0, "3": 3 },              // Pregunta 1: Familiares temen suicidio
    q2: { "0": 0, "3": 3 },              // Pregunta 2: Actitud poco colaboradora  
    q3: { "0": 0, "2": 2 },              // Pregunta 3: Deseos de morir
    q4: { "0": 0, "2": 2 },              // Pregunta 4: Ideas suicidas
    q5: { "no": 0, "si": 4 },            // Pregunta 5: Plan suicida
    q6: { "no": 0, "si": 2 },            // Pregunta 6: Antecedentes psiquiátricos
    q7: { "no": 0, "si": 2 },            // Pregunta 7: Hospitalización reciente
    q8: { "no": 0, "si": 1 },            // Pregunta 8: Intentos previos
    q9: { "no": 0, "si": 1 },            // Pregunta 9: Antecedentes familiares
    q10: { "no": 0, "si": 1 }            // Pregunta 10: Conflictos familiares
};

// Mapeo de nombres HTML a JavaScript para compatibilidad
const fieldMapping = {
    'planSuicida': 'q5',
    'antecedentesPs': 'q6',
    'acceso': 'q7',
    'aislamiento': 'q8',
    'alcohol': 'q9',
    'ira': 'q10'
};

let riskChart = null;

function calcularEdad(fechaNacimiento) {
    if (!fechaNacimiento) return;
    
    const fechaNac = new Date(fechaNacimiento);
    const fechaHoy = new Date();
    let edad = fechaHoy.getFullYear() - fechaNac.getFullYear();
    
    const mesHoy = fechaHoy.getMonth();
    const mesNac = fechaNac.getMonth();
    
    if (mesNac > mesHoy || (mesNac === mesHoy && fechaNac.getDate() > fechaHoy.getDate())) {
        edad--;
    }
    
    const edadInput = document.getElementById('edad');
    if (edadInput) {
        edadInput.value = edad;
    }
    
    setTimeout(calculateScore, 100);
}

function calculateScore() {
    let score = 0;
    let answeredQuestions = 0;
    
    console.log('=== CALCULANDO PUNTUACIÓN ===');
    
    // Recorrer todas las preguntas de la escala
    for (let i = 1; i <= 10; i++) {
        const fieldName = `q${i}`;
        let value = null;
        
        // Buscar el elemento seleccionado para esta pregunta
        const radioElement = document.querySelector(`input[name="${fieldName}"]:checked`);
        if (radioElement) {
            value = radioElement.value;
            answeredQuestions++;
        } else {
            // Verificar nombres alternativos usando el mapeo
            for (const [htmlName, jsName] of Object.entries(fieldMapping)) {
                if (jsName === fieldName) {
                    const altRadioElement = document.querySelector(`input[name="${htmlName}"]:checked`);
                    if (altRadioElement) {
                        value = altRadioElement.value;
                        answeredQuestions++;
                        break;
                    }
                }
            }
        }
        
        // Calcular puntos para esta pregunta
        if (value && riskScoring[fieldName] && riskScoring[fieldName][value] !== undefined) {
            const points = riskScoring[fieldName][value];
            score += points;
            console.log(`Pregunta ${i} (${fieldName}): ${value} = ${points} puntos`);
        } else {
            console.log(`Pregunta ${i} (${fieldName}): Sin respuesta`);
        }
    }
    
    console.log(`TOTAL: ${score} puntos (${answeredQuestions}/10 preguntas respondidas)`);
    
    // Actualizar interfaz
    const totalScoreElement = document.getElementById('totalScore');
    if (totalScoreElement) {
        totalScoreElement.textContent = score;
    }
    
    // Actualizar indicadores visuales
    updateProgressBar(score, 20); // Puntuación máxima real: 20 puntos
    updateRiskIndicators(score);
    updateRiskRecommendation(score);
    
    return { score, answeredQuestions };
}

function updateRiskRecommendation(score) {
    let nivel, alertClass, icon, recomendacion;
    
    // Limpiar alertas de emergencia previas
    const existingAlert = document.querySelector('.emergency-alert');
    if (existingAlert) existingAlert.remove();
    
    // Clasificación de riesgo según escala Barrero
    if (score >= 18) {
        nivel = 'RIESGO MUY ALTO - EMERGENCIA';
        alertClass = 'alert-danger';
        icon = 'bi-exclamation-octagon-fill';
        recomendacion = '¡EMERGENCIA PSIQUIÁTRICA! El paciente debe ser trasladado INMEDIATAMENTE a urgencias. Peligro de suicidio extremadamente elevado.';
        showEmergencyAlert(score);
    } else if (score >= 10) {
        nivel = 'RIESGO ALTO';
        alertClass = 'alert-danger';
        icon = 'bi-exclamation-triangle-fill';
        recomendacion = 'RIESGO ALTO: Se requiere intervención psiquiátrica urgente. Evaluar necesidad de hospitalización y supervisión constante.';
        showEmergencyAlert(score);
    } else if (score >= 5) {
        nivel = 'RIESGO MODERADO';
        alertClass = 'alert-warning';
        icon = 'bi-shield-exclamation';
        recomendacion = 'Riesgo moderado: Se requiere evaluación especializada y seguimiento estrecho. Implementar medidas preventivas específicas.';
    } else {
        nivel = 'RIESGO BAJO';
        alertClass = 'alert-success';
        icon = 'bi-shield-check';
        recomendacion = 'Riesgo bajo: El paciente no presenta un riesgo suicida significativo según esta evaluación. Continuar seguimiento rutinario.';
    }
    
    const recommendationElement = document.getElementById('recommendation');
    if (recommendationElement) {
        recommendationElement.className = `alert alert-enhanced ${alertClass} mb-0`;
        recommendationElement.innerHTML = `
            <h6 class="alert-heading mb-2">
                <i class="${icon} me-2"></i>
                <span id="riskLevel">${nivel}</span>
            </h6>
            <p class="mb-0" id="riskDescription">${recomendacion}</p>
        `;
    }
    
    console.log(`=== RESULTADO: ${nivel} (${score} puntos) ===`);
}

function showEmergencyAlert(score) {
    const alert = document.createElement('div');
    alert.className = 'alert alert-danger mt-3 emergency-alert';
    alert.innerHTML = `
        <h6 class="alert-heading">
            <i class="fas fa-ambulance me-2"></i>
            ¡ATENCIÓN MÉDICA INMEDIATA REQUERIDA!
        </h6>
        <p class="mb-2"><strong>Puntuación: ${score} puntos</strong> - Según el Dr. Sergio Pérez Barrero, puntuaciones ≥10 indican riesgo elevado que requiere atención psiquiátrica de urgencia.</p>
        <hr>
        <p class="mb-0">
            <small>
                <i class="fas fa-phone me-2"></i>
                <strong>Líneas de Crisis 24h:</strong> 135 (Argentina) | 911 (Emergencias)
            </small>
        </p>
    `;
    
    const recommendationElement = document.getElementById('recommendation');
    if (recommendationElement && recommendationElement.parentNode) {
        recommendationElement.parentNode.insertAdjacentElement('afterend', alert);
    }
}

function showToast(message, type = 'success') {
    const toastContainer = document.getElementById('toast-container');
    if (!toastContainer) return;
    
    const toast = document.createElement('div');
    toast.className = `toast show bg-${type}`;
    toast.innerHTML = `
        <div class="toast-body text-white">
            <i class="fas fa-${type === 'success' ? 'check' : 'exclamation-triangle'} me-2"></i>
            ${message}
        </div>
    `;
    
    toastContainer.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

function createRiskChart() {
    console.log('Creando gráfico circular de riesgo...');
    
    // Verificar que Chart.js esté disponible
    if (typeof Chart === 'undefined') {
        console.error('Chart.js no está disponible');
        return;
    }
    
    const ctx = document.getElementById('riskChart');
    if (!ctx) {
        console.error('Canvas riskChart no encontrado');
        return;
    }

    if (riskChart) {
        riskChart.destroy();
    }

    // Obtener puntuación actual
    const { score } = calculateScore();
    
    // Categorizar factores de riesgo por área
    const categories = {
        'Ideas y Planes': ['q3', 'q4', 'q5'], // Deseos morir, ideas, plan
        'Historia Clínica': ['q6', 'q7', 'q8'], // Antecedentes, hospital, intentos
        'Contexto Social': ['q1', 'q2', 'q9', 'q10'] // Familia teme, colaboración, ant. familiares, conflictos
    };

    const categoryData = [];
    const categoryLabels = [];
    const categoryColors = [
        '#FF6384', // Ideas y Planes - Rojo
        '#36A2EB', // Historia Clínica - Azul
        '#FFCE56'  // Contexto Social - Amarillo
    ];

    let totalFactorsPresent = 0;
    let totalPossibleFactors = 10;

    for (const [categoryName, factors] of Object.entries(categories)) {
        let categoryRisk = 0;
        let categoryFactors = factors.length;
        
        factors.forEach(factor => {
            let value = null;
            let fieldName = factor;
            
            // Buscar el valor en el formulario
            const radioElement = document.querySelector(`input[name="${fieldName}"]:checked`);
            if (radioElement) {
                value = radioElement.value;
            } else {
                // Verificar nombres alternativos
                for (const [htmlName, jsName] of Object.entries(fieldMapping)) {
                    if (jsName === fieldName) {
                        const altRadioElement = document.querySelector(`input[name="${htmlName}"]:checked`);
                        if (altRadioElement) {
                            value = altRadioElement.value;
                            break;
                        }
                    }
                }
            }
            
            // Contar si hay riesgo presente
            if (value && riskScoring[fieldName] && riskScoring[fieldName][value] > 0) {
                categoryRisk++;
                totalFactorsPresent++;
            }
        });
        
        categoryLabels.push(`${categoryName} (${categoryRisk}/${categoryFactors})`);
        categoryData.push(categoryRisk);
    }

    // Configuración del gráfico circular
    const config = {
        type: 'doughnut',
        data: {
            labels: categoryLabels,
            datasets: [{
                label: 'Factores de Riesgo Presentes',
                data: categoryData,
                backgroundColor: categoryColors,
                borderColor: categoryColors.map(color => color + 'CC'),
                borderWidth: 2,
                hoverBackgroundColor: categoryColors.map(color => color + 'DD'),
                hoverBorderWidth: 3
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: `Distribución de Factores de Riesgo - Total: ${totalFactorsPresent}/${totalPossibleFactors}`,
                    font: { size: 16, weight: 'bold' },
                    padding: { top: 10, bottom: 30 }
                },
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 20,
                        usePointStyle: true,
                        font: { size: 12 }
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const label = context.label || '';
                            const value = context.parsed || 0;
                            const percentage = totalFactorsPresent > 0 ? 
                                ((value / totalFactorsPresent) * 100).toFixed(1) : 0;
                            return `${label}: ${value} factores (${percentage}%)`;
                        }
                    }
                }
            },
            cutout: '40%', // Hacer el agujero del centro más grande
            animation: {
                animateRotate: true,
                animateScale: true,
                duration: 1000
            }
        }
    };

    console.log('Datos del gráfico:', categoryData);
    console.log('Factores presentes:', totalFactorsPresent);
    
    try {
        riskChart = new Chart(ctx, config);
        console.log('Gráfico circular creado exitosamente');
        
        // Agregar información adicional en el centro
        addCenterText(score, totalFactorsPresent);
        
    } catch (error) {
        console.error('Error al crear el gráfico:', error);
    }
}

function addCenterText(score, factorsPresent) {
    // Esta función se puede usar para agregar texto en el centro del gráfico doughnut
    const canvas = document.getElementById('riskChart');
    if (!canvas) return;
    
    const centerTextDiv = document.querySelector('.chart-center-text');
    if (centerTextDiv) centerTextDiv.remove();
    
    const centerDiv = document.createElement('div');
    centerDiv.className = 'chart-center-text';
    centerDiv.style.cssText = `
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        text-align: center;
        pointer-events: none;
        font-weight: bold;
    `;
    
    centerDiv.innerHTML = `
        <div style="font-size: 24px; color: #333; margin-bottom: 5px;">${score}</div>
        <div style="font-size: 12px; color: #666;">PUNTOS</div>
        <div style="font-size: 10px; color: #999; margin-top: 5px;">${factorsPresent}/10 factores</div>
    `;
    
    const chartWrapper = canvas.parentNode;
    chartWrapper.style.position = 'relative';
    chartWrapper.appendChild(centerDiv);
}

function toggleChart() {
    console.log('Toggle chart llamado');
    const chartContainer = document.getElementById('chart-container');
    const toggleBtn = document.getElementById('toggle-chart');
    
    if (!chartContainer || !toggleBtn) {
        console.error('Elementos del gráfico no encontrados');
        return;
    }
    
    if (chartContainer.style.display === 'none' || !chartContainer.style.display) {
        console.log('Mostrando gráfico circular...');
        chartContainer.style.display = 'block';
        toggleBtn.innerHTML = '<i class="fas fa-chart-pie me-2"></i>Ocultar Gráfico';
        setTimeout(() => {
            createRiskChart();
        }, 100);
    } else {
        console.log('Ocultando gráfico...');
        chartContainer.style.display = 'none';
        toggleBtn.innerHTML = '<i class="fas fa-chart-pie me-2"></i>Análisis Visual';
        
        // Limpiar texto del centro si existe
        const centerText = document.querySelector('.chart-center-text');
        if (centerText) centerText.remove();
    }
}

function printEvaluation() {
    const fechaHora = new Date().toLocaleString('es-ES');
    const puntuacion = document.getElementById('totalScore')?.textContent || '0';
    const recommendationElement = document.getElementById('recommendation');
    
    let nivelRiesgo = 'No calculado';
    if (recommendationElement) {
        const text = recommendationElement.textContent;
        if (text.includes('ALTO')) nivelRiesgo = 'ALTO';
        else if (text.includes('moderado')) nivelRiesgo = 'MODERADO';
        else if (text.includes('bajo')) nivelRiesgo = 'BAJO';
    }
    
    const observaciones = document.getElementById('observaciones-generales')?.value || 'Sin observaciones';
    const observacionesProfesional = document.getElementById('profesional-observaciones')?.value || 'Sin observaciones adicionales';
    
    const printContent = `
        <div style="text-align: center; margin-bottom: 30px; border-bottom: 2px solid #333; padding-bottom: 20px;">
            <h1>ESCALA DE EVALUACION DE RIESGO DE SUICIDIO</h1>
            <h2>Barrero y Cols.</h2>
            <p><strong>Fecha:</strong> ${fechaHora}</p>
        </div>
        
        <div style="margin-bottom: 25px;">
            <h3>RESULTADO DE LA EVALUACION</h3>
            <div style="border: 2px solid #007bff; padding: 15px; background: #f8f9fa;">
                <p><strong>Puntuacion Total:</strong> ${puntuacion} puntos</p>
                <p><strong>Nivel de Riesgo:</strong> ${nivelRiesgo}</p>
            </div>
        </div>
        
        <div style="margin-bottom: 25px;">
            <h3>OBSERVACIONES GENERALES</h3>
            <p>${observaciones}</p>
        </div>
        
        <div style="margin-bottom: 25px;">
            <h3>OBSERVACIONES PROFESIONALES</h3>
            <p>${observacionesProfesional}</p>
        </div>
        
        <div style="margin-bottom: 25px;">
            <p><em>Esta evaluacion es una herramienta de apoyo clinico y no reemplaza el juicio profesional.</em></p>
        </div>
    `;
    
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <html>
            <head>
                <title>Evaluacion de Riesgo de Suicidio - Escala Barrero</title>
                <style>
                    body { font-family: Arial, sans-serif; margin: 20px; line-height: 1.4; }
                    @media print { body { margin: 0; } }
                </style>
            </head>
            <body>${printContent}</body>
        </html>
    `);
    
    printWindow.document.close();
    printWindow.print();
    showToast('Documento preparado para imprimir');
}

function clearForm() {
    if (confirm('Esta seguro de que desea limpiar todos los datos del formulario?')) {
        document.querySelectorAll('input, select, textarea').forEach(element => {
            if (element.type === 'radio' || element.type === 'checkbox') {
                element.checked = false;
            } else {
                element.value = '';
            }
        });
        
        const totalScoreElement = document.getElementById('totalScore');
        if (totalScoreElement) totalScoreElement.textContent = '0';
        
        const recommendationElement = document.getElementById('recommendation');
        if (recommendationElement) {
            recommendationElement.className = 'alert alert-success mb-0';
            recommendationElement.innerHTML = `
                <i class="bi bi-check-circle-fill me-2"></i>
                Riesgo bajo: El paciente no presenta un riesgo suicida significativo segun esta evaluacion.
            `;
        }
        
        const emergencyAlert = document.querySelector('.emergency-alert');
        if (emergencyAlert) emergencyAlert.remove();
        
        const chartContainer = document.getElementById('chart-container');
        if (chartContainer) {
            chartContainer.style.display = 'none';
            const toggleBtn = document.getElementById('toggle-chart');
            if (toggleBtn) {
                toggleBtn.innerHTML = '<i class="fas fa-chart-line me-2"></i>Mostrar Grafico';
            }
        }
        
        showToast('Formulario limpiado correctamente');
    }
}

document.addEventListener('DOMContentLoaded', function() {
    console.log('Inicializando Escala Barrero con sistema mejorado...');
    
    // Verificar Chart.js
    if (typeof Chart !== 'undefined') {
        console.log('Chart.js version:', Chart.version);
    } else {
        console.warn('Chart.js no disponible en DOMContentLoaded');
    }
    
    // Event listeners para radio buttons y selects
    document.querySelectorAll('input[type="radio"], select').forEach(element => {
        element.addEventListener('change', function() {
            console.log(`Campo modificado: ${this.name} = ${this.value}`);
            
            // Recalcular score usando la nueva función
            calculateScore();
            
            // Actualizar gráfico si está visible
            const chartContainer = document.getElementById('chart-container');
            if (chartContainer && chartContainer.style.display !== 'none') {
                setTimeout(createRiskChart, 100);
            }
        });
    });
    
    // Fecha de nacimiento para calcular edad
    const fechaNacInput = document.getElementById('fecha-nacimiento');
    if (fechaNacInput) {
        fechaNacInput.addEventListener('change', function() {
            calcularEdad(this.value);
        });
    }
    
    // Botón toggle chart
    const toggleChartButton = document.getElementById('toggle-chart');
    if (toggleChartButton) {
        console.log('Botón toggle chart encontrado');
        toggleChartButton.addEventListener('click', toggleChart);
    } else {
        console.error('Botón toggle chart NO encontrado');
    }
    
    // Cálculo inicial después de cargar la página
    setTimeout(() => {
        console.log('Ejecutando evaluación inicial...');
        calculateScore();
        console.log('Inicialización completada');
        
        // Verificar Chart.js después del timeout
        if (typeof Chart !== 'undefined') {
            console.log('Chart.js disponible después de timeout');
        } else {
            console.error('Chart.js TODAVIA no disponible después de timeout');
        }
    }, 500);
});

function updateRiskIndicators(score) {
    const scoreCard = document.getElementById('scoreCard');
    const riskCard = document.getElementById('riskCard');
    const riskIcon = document.getElementById('riskIcon');
    const progressBar = document.getElementById('progressBar');
    
    // Limpiar clases previas
    scoreCard?.classList.remove('risk-low', 'risk-medium', 'risk-high');
    riskCard?.classList.remove('risk-low', 'risk-medium', 'risk-high');
    
    let level, iconClass, cardClass, progressColor;
    
    // Clasificación según Barrero (puntuación máxima: 20)
    if (score >= 18) {
        level = "Riesgo Muy Alto";
        iconClass = "bi-shield-x text-danger";
        cardClass = "risk-high";
        progressColor = "#dc3545";
    } else if (score >= 10) {
        level = "Riesgo Alto";
        iconClass = "bi-shield-exclamation text-danger";
        cardClass = "risk-high";
        progressColor = "#dc3545";
    } else if (score >= 5) {
        level = "Riesgo Moderado";
        iconClass = "bi-shield-exclamation text-warning";
        cardClass = "risk-medium";
        progressColor = "#ffc107";
    } else {
        level = "Riesgo Bajo";
        iconClass = "bi-shield-check text-success";
        cardClass = "risk-low";
        progressColor = "#28a745";
    }
    
    // Actualizar elementos visuales
    if (scoreCard) scoreCard.classList.add(cardClass);
    if (riskCard) riskCard.classList.add(cardClass);
    if (riskIcon) {
        riskIcon.className = iconClass + " me-3";
        riskIcon.style.fontSize = "2rem";
    }
    
    // Actualizar barra de progreso con color apropiado
    if (progressBar) {
        progressBar.style.background = `linear-gradient(90deg, ${progressColor}, ${progressColor}dd)`;
    }
    
    console.log(`Indicadores actualizados: ${level} (${score} puntos)`);
}

function updateProgressBar(score, maxScore = 20) {
    const progressBar = document.getElementById('progressBar');
    const percentage = Math.min((score / maxScore) * 100, 100);
    
    if (progressBar) {
        progressBar.style.width = percentage + '%';
        
        // Agregar animación suave
        progressBar.style.transition = 'width 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
    }
    
    console.log(`Barra de progreso: ${percentage.toFixed(1)}% (${score}/${maxScore})`);
}