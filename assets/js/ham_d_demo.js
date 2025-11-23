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

// Función para exportar a PDF
function exportarAPDF() {
    const { jsPDF } = window.jspdf;

    // Verificar que haya resultados
    const resultElement = document.getElementById('result');
    if (!resultElement || resultElement.style.display === 'none') {
        alert('Complete la evaluación primero para exportar el reporte.');
        return;
    }

    // Mostrar loading
    const exportBtn = document.querySelector('.btn-export');
    const originalText = exportBtn.innerHTML;
    exportBtn.innerHTML = '<i class="bi bi-hourglass-split"></i> Generando PDF...';
    exportBtn.disabled = true;

    // Crear contenedor temporal con todo el contenido relevante
    const tempContainer = document.createElement('div');
    tempContainer.style.width = '794px'; // Ancho A4 en píxeles
    tempContainer.style.background = 'white';
    tempContainer.style.padding = '5px 5px 5px 5px'; // Márgenes muy estrechos
    tempContainer.style.fontFamily = 'Arial, sans-serif';
    tempContainer.style.position = 'absolute';
    tempContainer.style.left = '-9999px';
    tempContainer.style.top = '0';
    tempContainer.style.zIndex = '-1';

    // Agregar estilos CSS para el PDF
    const style = document.createElement('style');
    style.textContent = `
        .pdf-content { max-width: 100%; margin: 0; font-size: 9px !important; line-height: 1.2; padding: 10px !important; }
        .pdf-content * { box-sizing: border-box; }
        .pdf-content .glass-card { background: white !important; border: 1px solid #ddd !important; box-shadow: none !important; padding: 8px !important; margin: 5px 0 !important; }
        .pdf-content h1 { color: #2c3e50 !important; font-size: 16px !important; margin: 0 0 8px 0 !important; text-align: center; }
        .pdf-content h2 { color: #2c3e50 !important; font-size: 11px !important; margin: 8px 0 4px 0 !important; border-bottom: 1px solid #3498db !important; padding-bottom: 2px !important; }
        .pdf-content h3 { color: #333 !important; font-size: 10px !important; margin: 4px 0 2px 0 !important; }
        .pdf-content .section-heading, .pdf-content .section-badge, .pdf-content .section-description { display: none !important; }
        .pdf-content .hero-card__body, .pdf-content .hero-card__aside { display: none !important; }
        .pdf-content .total-score { color: #2c3e50 !important; font-size: 28px !important; margin: 3px 0 !important; }
        .pdf-content .max-score { font-size: 11px !important; margin: 0 !important; }
        .pdf-content .chart-wrapper { height: 300px !important; margin: 8px 0 !important; }
        .pdf-content .form-control { border: 1px solid #ddd; padding: 2px 4px !important; margin-bottom: 2px !important; font-size: 8px !important; }
        .pdf-content .form-label { font-size: 8px !important; margin-bottom: 1px !important; font-weight: 600 !important; }
        .pdf-content .row { margin: 0 -3px !important; }
        .pdf-content .col-md-3, .pdf-content .col-md-4, .pdf-content .col-md-6, .pdf-content .col-md-2 { padding: 0 3px !important; }
        .pdf-content .g-3 { margin: 0 !important; }
        .pdf-content .mb-4 { margin-bottom: 5px !important; }
        .pdf-content .item { margin-bottom: 5px !important; padding-bottom: 3px !important; border-bottom: 1px solid #eee !important; }
        .pdf-content .item-title { font-size: 9px !important; margin-bottom: 2px !important; }
        .pdf-content .item-title i { display: none !important; }
        .pdf-content .options { display: block !important; }
        .pdf-content .option { padding: 2px 4px !important; margin: 1px 0 !important; font-size: 8px !important; display: block !important; border-radius: 2px !important; }
        .pdf-content .option.selected { background-color: #e8f4f8 !important; border: 2px solid #3498db !important; font-weight: bold !important; }
        .pdf-content .option-text { font-size: 8px !important; }
        .pdf-content .option-score { font-size: 8px !important; }
        .pdf-content .interpretation { padding: 6px !important; margin: 5px 0 !important; font-size: 9px !important; border-radius: 4px !important; }
        .pdf-content .severity-container { margin: 5px 0 !important; }
        .pdf-content .severity-progress { height: 12px !important; margin: 3px 0 !important; }
        .pdf-content .alert { margin: 5px 0 !important; padding: 6px !important; font-size: 8px !important; }
        .pdf-content .card-title { font-size: 11px !important; margin-bottom: 6px !important; }
        .pdf-content .calculate-btn-container, .pdf-content .no-print { display: none !important; }
        .pdf-content .score-display { padding: 8px !important; margin-bottom: 8px !important; }
        .pdf-content .action-buttons { display: none !important; }
        .pdf-content input[type="radio"] { margin-right: 2px !important; }
        .pdf-content label.option input { display: inline-block !important; width: auto !important; }
        .pdf-content hr { margin: 6px 0 !important; border-top: 1px solid #bdc3c7 !important; }
        .pdf-content .datos-paciente-compact { display: grid !important; grid-template-columns: repeat(4, 1fr) !important; gap: 3px !important; }
        .pdf-content .datos-paciente-compact .dato-item { font-size: 7px !important; }
        .pdf-content .datos-paciente-compact .dato-label { font-weight: bold !important; color: #555 !important; }
        .pdf-content .datos-paciente-compact .dato-value { color: #222 !important; }
    `;
    tempContainer.appendChild(style);

    // Crear contenido del PDF
    const contentDiv = document.createElement('div');
    contentDiv.className = 'pdf-content';

    // 1. Encabezado ultra compacto
    const header = document.createElement('div');
    header.innerHTML = `
        <h1 style="margin-bottom: 5px;">Escala de Depresión de Hamilton (HAM-D)</h1>
        <p style="text-align: center; color: #7f8c8d; margin: 0 0 5px 0; font-size: 9px;">Dr. Mauricio Villamandos - Especialista en Psiquiatría | Fecha: ${new Date().toLocaleDateString('es-AR')}</p>
        <hr style="margin: 5px 0;">
    `;
    contentDiv.appendChild(header);

    // 2. Datos generales del paciente (ultra compacto - máximo 1/3 de la hoja)
    const datosGeneralesSection = document.getElementById('datos-generales');
    if (datosGeneralesSection) {
        const datosTitle = document.createElement('h2');
        datosTitle.textContent = 'Datos del Paciente';
        contentDiv.appendChild(datosTitle);
        
        // Crear versión ultra compacta en 4 columnas
        const datosCompact = document.createElement('div');
        datosCompact.className = 'datos-paciente-compact';
        
        const inputs = datosGeneralesSection.querySelectorAll('input, select');
        inputs.forEach(input => {
            if (input.value && input.value.trim() !== '') {
                const label = input.closest('.col-md-3, .col-md-4, .col-md-6, .col-md-2, .col-md-12')?.querySelector('label');
                if (label) {
                    const datoItem = document.createElement('div');
                    datoItem.className = 'dato-item';
                    const labelText = label.textContent.trim().replace(/\s+/g, ' ').replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑ\s]/g, '');
                    datoItem.innerHTML = `<span class="dato-label">${labelText}:</span> <span class="dato-value">${input.value}</span>`;
                    datosCompact.appendChild(datoItem);
                }
            }
        });
        
        contentDiv.appendChild(datosCompact);
    }

    // 3. Respuestas de la escala HAM-D (solo las seleccionadas para compactar)
    const escalaSection = document.getElementById('escala-ham-d');
    if (escalaSection) {
        const escalaTitle = document.createElement('h2');
        escalaTitle.textContent = 'Respuestas HAM-D';
        contentDiv.appendChild(escalaTitle);
        
        // Crear versión compacta solo con respuestas seleccionadas
        const escalaCompact = document.createElement('div');
        escalaCompact.style.fontSize = '9px';
        
        for (let i = 1; i <= 17; i++) {
            const selectedInput = document.querySelector(`input[name="item${i}"]:checked`);
            if (selectedInput) {
                const itemDiv = document.createElement('div');
                itemDiv.style.marginBottom = '5px';
                itemDiv.style.padding = '5px';
                itemDiv.style.backgroundColor = '#f8f9fa';
                itemDiv.style.borderLeft = '3px solid #3498db';
                
                const itemTitle = selectedInput.closest('.item').querySelector('.item-title').textContent;
                const itemValue = selectedInput.value;
                const itemText = selectedInput.closest('label').querySelector('.option-text').textContent;
                
                itemDiv.innerHTML = `<strong>${itemTitle}</strong><br>Puntuación: ${itemValue} - ${itemText}`;
                escalaCompact.appendChild(itemDiv);
            }
        }
        
        contentDiv.appendChild(escalaCompact);
    }

    // 4. Resultados
    const resultTitle = document.createElement('h2');
    resultTitle.textContent = 'Resultados';
    contentDiv.appendChild(resultTitle);
    
    const resultClone = resultElement.cloneNode(true);
    
    // Ocultar botones de acción y alertas innecesarias
    const actionButtons = resultClone.querySelector('.action-buttons');
    if (actionButtons) actionButtons.style.display = 'none';
    
    const alertsToHide = resultClone.querySelectorAll('.alert');
    alertsToHide.forEach(alert => alert.style.display = 'none');
    
    // Mantener el chart-wrapper pero lo vamos a reemplazar con imagen después
    const chartWrapper = resultClone.querySelector('.chart-wrapper');
    if (chartWrapper) {
        chartWrapper.style.height = '300px';
        chartWrapper.style.marginTop = '10px';
    }
    
    contentDiv.appendChild(resultClone);

    tempContainer.appendChild(contentDiv);
    document.body.appendChild(tempContainer);

    // Función para capturar el gráfico radar como imagen
    const captureRadarChart = () => {
        return new Promise((resolve) => {
            setTimeout(() => {
                const radarChartCanvas = document.getElementById('radarChart');
                if (radarChartCanvas && radarChart) {
                    try {
                        const chartImage = radarChartCanvas.toDataURL('image/png', 1.0);
                        resolve(chartImage);
                    } catch (error) {
                        console.error('Error capturando gráfico:', error);
                        resolve(null);
                    }
                } else {
                    resolve(null);
                }
            }, 100);
        });
    };

    // Capturar el gráfico radar primero, luego reemplazarlo con imagen
    captureRadarChart().then(radarImageData => {
        // Si capturamos el gráfico, reemplazar el canvas con una imagen
        if (radarImageData) {
            const chartWrapper = tempContainer.querySelector('.chart-wrapper');
            if (chartWrapper) {
                chartWrapper.innerHTML = '';
                const radarImg = document.createElement('img');
                radarImg.src = radarImageData;
                radarImg.style.width = '100%';
                radarImg.style.maxWidth = '400px';
                radarImg.style.height = 'auto';
                radarImg.style.display = 'block';
                radarImg.style.margin = '0 auto';
                chartWrapper.appendChild(radarImg);
            }
        }
        
        // Esperar un poco más para que se apliquen los estilos
        setTimeout(() => {
            // Configurar opciones para html2canvas
            const options = {
                scale: 1.5,
                useCORS: true,
                allowTaint: true,
                backgroundColor: '#ffffff',
                logging: false,
                windowWidth: 794
            };

            // Capturar el contenedor temporal
            html2canvas(tempContainer, options).then(canvas => {
                // Remover contenedor temporal
                document.body.removeChild(tempContainer);

            const imgData = canvas.toDataURL('image/png');

            // Crear PDF A4
            const pdf = new jsPDF({
                orientation: 'portrait',
                unit: 'mm',
                format: 'a4'
            });

            // Dimensiones A4
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = pdf.internal.pageSize.getHeight();

            // Calcular dimensiones manteniendo proporción
            const imgWidth = pdfWidth - 20;
            const imgHeight = (canvas.height * imgWidth) / canvas.width;

            // Dividir en páginas A4 con márgenes mínimos
            const marginTop = 5;
            const marginSide = 5;
            const pageHeight = pdfHeight - (marginTop * 2);
            const pageHeightPx = (pageHeight * canvas.width) / imgWidth;
            let yOffset = 0;
            let pageNum = 0;
            const maxPages = 2; // Limitar a 2 páginas

            while (yOffset < canvas.height && pageNum < maxPages) {
                if (pageNum > 0) {
                    pdf.addPage();
                }

                const sourceHeight = Math.min(pageHeightPx, canvas.height - yOffset);
                const targetHeight = (sourceHeight * imgWidth) / canvas.width;

                // Crear canvas temporal para esta página
                const pageCanvas = document.createElement('canvas');
                const pageCtx = pageCanvas.getContext('2d');
                pageCanvas.width = canvas.width;
                pageCanvas.height = sourceHeight;

                pageCtx.drawImage(
                    canvas,
                    0, yOffset,
                    canvas.width, sourceHeight,
                    0, 0,
                    canvas.width, sourceHeight
                );

                const pageImgData = pageCanvas.toDataURL('image/png', 0.95);
                pdf.addImage(pageImgData, 'PNG', marginSide, marginTop, imgWidth, targetHeight);

                yOffset += sourceHeight;
                pageNum++;
            }

            // Agregar metadatos
            pdf.setProperties({
                title: 'Evaluación HAM-D Completa - Escala de Depresión',
                subject: 'Reporte clínico automatizado con datos del paciente',
                author: 'Dr. Mauricio Villamandos',
                creator: 'Sistema HCPE'
            });

            // Generar nombre del archivo
            const fecha = new Date().toISOString().split('T')[0];

            // Buscar los inputs de nombre y apellido de manera más robusta
            const nombreInput = document.querySelector('#datos-generales input[type="text"]:nth-of-type(1)');
            const apellidoInput = document.querySelector('#datos-generales input[type="text"]:nth-of-type(2)');

            const nombrePaciente = nombreInput ? nombreInput.value || 'Paciente' : 'Paciente';
            const apellidoPaciente = apellidoInput ? apellidoInput.value || '' : '';
            const nombreArchivo = `HAM-D_Completo_${nombrePaciente}_${apellidoPaciente}_${fecha}.pdf`.replace(/\s+/g, '_');

            // Descargar PDF
            pdf.save(nombreArchivo);

                // Restaurar botón
                exportBtn.innerHTML = originalText;
                exportBtn.disabled = false;
                
                alert('PDF completo generado correctamente');
            }).catch(error => {
                // Remover contenedor temporal en caso de error
                if (document.body.contains(tempContainer)) {
                    document.body.removeChild(tempContainer);
                }
                console.error('Error generando PDF:', error);
                alert('Error al generar el PDF. Intente nuevamente.');
                
                // Restaurar botón
                exportBtn.innerHTML = originalText;
                exportBtn.disabled = false;
            });
        }, 200); // Delay para aplicar estilos
    });
}// Función para exportar a Word (formato DOCX con HTML)
function exportarAWord() {
    const resultElement = document.getElementById('result');
    
    if (!resultElement || resultElement.style.display === 'none') {
        alert('Complete la evaluación primero para exportar el reporte.');
        return;
    }

    // Obtener datos del paciente
    const nombreInput = document.querySelector('#datos-generales input[type="text"]:nth-of-type(1)');
    const apellidoInput = document.querySelector('#datos-generales input[type="text"]:nth-of-type(2)');
    const nombrePaciente = nombreInput ? nombreInput.value || 'Paciente' : 'Paciente';
    const apellidoPaciente = apellidoInput ? apellidoInput.value || '' : '';
    
    // Obtener datos del resultado
    const totalScore = document.getElementById('totalScore').textContent;
    const interpretation = document.getElementById('interpretation').textContent;
    
    // Construir contenido HTML para Word
    let htmlContent = `<!DOCTYPE html>
<html xmlns:o='urn:schemas-microsoft-com:office:office' 
      xmlns:w='urn:schemas-microsoft-com:office:word'
      xmlns='http://www.w3.org/TR/REC-html40'>
<head>
    <meta charset='utf-8'>
    <title>HAM-D - ${nombrePaciente} ${apellidoPaciente}</title>
    <style>
        body { font-family: 'Calibri', sans-serif; margin: 2cm; line-height: 1.6; }
        h1 { color: #2c3e50; text-align: center; font-size: 24pt; margin-bottom: 10pt; }
        h2 { color: #2c3e50; font-size: 16pt; border-bottom: 2px solid #3498db; padding-bottom: 5pt; margin-top: 20pt; }
        h3 { color: #34495e; font-size: 14pt; margin-top: 15pt; }
        p { margin: 5pt 0; font-size: 11pt; }
        .subtitle { text-align: center; color: #7f8c8d; font-size: 12pt; margin-bottom: 20pt; }
        .info-row { margin: 8pt 0; }
        .label { font-weight: bold; color: #2c3e50; }
        .value { color: #34495e; }
        .score-box { background-color: #ecf0f1; padding: 15pt; text-align: center; border: 2px solid #3498db; margin: 15pt 0; }
        .score-value { font-size: 36pt; font-weight: bold; color: #2c3e50; }
        .interpretation { background-color: #d5e8f7; padding: 12pt; border-left: 4px solid #3498db; margin: 15pt 0; }
        .item-response { background-color: #f8f9fa; padding: 8pt; margin: 5pt 0; border-left: 3px solid #3498db; }
        .item-title { font-weight: bold; color: #2c3e50; }
        .item-score { color: #e74c3c; font-weight: bold; }
        table { width: 100%; border-collapse: collapse; margin: 10pt 0; }
        td { padding: 5pt; border: 1px solid #bdc3c7; font-size: 10pt; }
        .header-cell { background-color: #3498db; color: white; font-weight: bold; }
        hr { border: none; border-top: 1px solid #bdc3c7; margin: 15pt 0; }
    </style>
</head>
<body>
    <h1>Escala de Depresión de Hamilton (HAM-D)</h1>
    <p class='subtitle'>Dr. Mauricio Villamandos - Especialista en Psiquiatría</p>
    <p class='subtitle'>Fecha: ${new Date().toLocaleDateString('es-AR', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
    <hr>
    
    <h2>Datos Generales del Paciente</h2>
`;

    // Agregar datos del paciente
    const datosGenerales = document.getElementById('datos-generales');
    if (datosGenerales) {
        const inputs = datosGenerales.querySelectorAll('input, select, textarea');
        const datosTable = [];
        
        inputs.forEach(input => {
            const label = input.closest('.col-md-3, .col-md-4, .col-md-6, .col-md-12')?.querySelector('label');
            if (label && input.value) {
                const labelText = label.textContent.trim().replace(/\s+/g, ' ');
                datosTable.push({ label: labelText, value: input.value });
            }
        });
        
        if (datosTable.length > 0) {
            htmlContent += '<table><tbody>';
            for (let i = 0; i < datosTable.length; i += 2) {
                htmlContent += '<tr>';
                htmlContent += `<td class='header-cell'>${datosTable[i].label}</td>`;
                htmlContent += `<td>${datosTable[i].value}</td>`;
                if (i + 1 < datosTable.length) {
                    htmlContent += `<td class='header-cell'>${datosTable[i + 1].label}</td>`;
                    htmlContent += `<td>${datosTable[i + 1].value}</td>`;
                } else {
                    htmlContent += '<td colspan="2"></td>';
                }
                htmlContent += '</tr>';
            }
            htmlContent += '</tbody></table>';
        }
    }
    
    // Agregar respuestas de la escala
    htmlContent += '<h2>Respuestas de la Escala HAM-D</h2>';
    
    for (let i = 1; i <= 17; i++) {
        const selectedInput = document.querySelector(`input[name="item${i}"]:checked`);
        if (selectedInput) {
            const itemTitle = selectedInput.closest('.item').querySelector('.item-title').textContent;
            const itemValue = selectedInput.value;
            const itemText = selectedInput.closest('label').querySelector('.option-text').textContent;
            
            htmlContent += `<div class='item-response'>
                <span class='item-title'>${itemTitle}</span><br>
                <span class='item-score'>Puntuación: ${itemValue} puntos</span> - ${itemText}
            </div>`;
        }
    }
    
    // Agregar resultados
    htmlContent += '<h2>Resultados de la Evaluación</h2>';
    htmlContent += `<div class='score-box'>
        <p style='margin: 0; font-weight: bold; font-size: 12pt;'>PUNTUACIÓN TOTAL</p>
        <p class='score-value'>${totalScore}</p>
        <p style='margin: 0; font-size: 12pt;'>de 52 puntos</p>
    </div>`;
    
    htmlContent += `<div class='interpretation'>
        <h3 style='margin-top: 0;'>Interpretación Clínica</h3>
        <p>${interpretation}</p>
    </div>`;
    
    // Agregar dominios
    const { domainScores } = calculateDomainScores();
    htmlContent += '<h3>Puntuación por Dominios</h3>';
    htmlContent += '<table><thead><tr><td class="header-cell">Dominio</td><td class="header-cell">Puntuación</td></tr></thead><tbody>';
    for (const [domain, score] of Object.entries(domainScores)) {
        htmlContent += `<tr><td>${domain}</td><td style='text-align: center; font-weight: bold;'>${score}</td></tr>`;
    }
    htmlContent += '</tbody></table>';
    
    // Pie de documento
    htmlContent += `<hr>
    <p style='font-size: 9pt; color: #7f8c8d; text-align: center;'>
        Este documento fue generado automáticamente por el Sistema HCPE<br>
        © ${new Date().getFullYear()} Psi.Co.Di.Na.M.& C. - Dr. Mauricio Villamandos
    </p>
</body>
</html>`;
    
    // Crear blob con formato Word
    const blob = new Blob(['\ufeff', htmlContent], {
        type: 'application/msword'
    });
    
    // Descargar archivo
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const fecha = new Date().toISOString().split('T')[0];
    a.download = `HAM-D_${nombrePaciente}_${apellidoPaciente}_${fecha}.doc`;
    a.click();
    URL.revokeObjectURL(url);
    
    alert('Documento Word generado correctamente');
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
