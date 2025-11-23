/**
 * DAST-10 Demo – Evaluación digital
 * Autor: Dr. Mauricio Villamandos · Adaptación FRONTEND
 */

const DAST_CONFIG = {
	totalItems: 10,
	maxScore: 10,
	severityLevels: [
		{
			key: 'none',
			min: 0,
			max: 0,
			label: 'Sin riesgo',
			badgeClass: 'severity-none',
			summary: 'No se identifican indicadores de consumo problemático. Mantener educación preventiva y monitoreo en controles periódicos.',
			actionText: 'Reforzar factores protectores y seguimiento habitual.',
			riskBlockId: 'risk-level-0',
			actionBlockId: 'action-0',
			printText: 'Zona I — Sin riesgo. Continuar vigilancia clínica rutinaria.'
		},
		{
			key: 'low',
			min: 1,
			max: 2,
			label: 'Riesgo bajo',
			badgeClass: 'severity-low',
			summary: 'Uso experimental u ocasional con potencial de impacto. Conviene reforzar motivación y hábitos saludables.',
			actionText: 'Implementar intervención breve, psicoeducación y reevaluación en el corto plazo.',
			riskBlockId: 'risk-level-1',
			actionBlockId: 'action-1',
			printText: 'Zona II — Riesgo bajo. Indicar estrategias motivacionales y educación preventiva.'
		},
		{
			key: 'moderate',
			min: 3,
			max: 5,
			label: 'Riesgo moderado',
			badgeClass: 'severity-moderate',
			summary: 'Probable trastorno leve-moderado con consecuencias clínicas. Requiere intervención estructurada.',
			actionText: 'Planificar intervención breve intensificada y considerar derivación a dispositivos especializados.',
			riskBlockId: 'risk-level-2',
			actionBlockId: 'action-2',
			printText: 'Zona III — Riesgo moderado. Recomendar intervención específica y monitoreo estrecho.'
		},
		{
			key: 'high',
			min: 6,
			max: 10,
			label: 'Riesgo alto',
			badgeClass: 'severity-high',
			summary: 'Alta probabilidad de trastorno grave por consumo. Precisa abordaje integral y derivación inmediata.',
			actionText: 'Solicitar evaluación especializada urgente, diseñar plan de seguridad y coordinar red asistencial.',
			riskBlockId: 'risk-level-3',
			actionBlockId: 'action-3',
			printText: 'Zona IV — Riesgo alto. Derivar de manera urgente y establecer plan de seguridad.'
		}
	]
};

const patientPrintMap = {
	patientName: 'printName',
	patientDni: 'printDni',
	patientDate: 'printDate',
	patientProfessional: 'printProfessional',
	patientSetting: 'printSetting'
};

const settingLabels = {
	consultorio: 'Consultorio',
	urgencia: 'Guardia / Urgencias',
	'hospital-dia': 'Hospital de día',
	internacion: 'Internación',
	otros: 'Otros'
};

const riskBlockIds = ['risk-level-0', 'risk-level-1', 'risk-level-2', 'risk-level-3'];
const actionBlockIds = ['action-0', 'action-1', 'action-2', 'action-3'];

let dastState = {
	score: 0,
	answered: 0,
	severityKey: 'none'
};

let dastChartInstance = null;

document.addEventListener('DOMContentLoaded', () => {
	if (!document.getElementById('dastForm')) return;

	initialisePatientSection();
	initialiseQuestionnaire();
	initialiseChart();
	updateProgress(0);
	updateResults(0, 0);
});

function initialisePatientSection() {
	const todayField = document.getElementById('patientDate');
	if (todayField && !todayField.value) {
		const today = new Date();
		todayField.value = today.toISOString().split('T')[0];
		updatePrintField('patientDate');
	}

	Object.keys(patientPrintMap).forEach(fieldId => {
		const element = document.getElementById(fieldId);
		if (!element) return;

		if (!element.dataset.listenerBound) {
			const eventType = element.tagName === 'SELECT' || element.type === 'date' ? 'change' : 'input';
			element.addEventListener(eventType, () => updatePrintField(fieldId));
			element.dataset.listenerBound = 'true';
		}

		updatePrintField(fieldId);
	});
}

function initialiseQuestionnaire() {
	const form = document.getElementById('dastForm');
	const radioInputs = form.querySelectorAll('input[type="radio"]');
	radioInputs.forEach(input => {
		input.addEventListener('change', () => {
			const { score, answered } = calculateScore();
			dastState.score = score;
			dastState.answered = answered;
			updateProgress(answered);
			updateResults(score, answered);
		});
	});

	const printButton = document.getElementById('printButton');
	if (printButton) {
		printButton.addEventListener('click', handlePrintRequest);
	}

	const resetButton = document.getElementById('resetButton');
	if (resetButton) {
		resetButton.addEventListener('click', handleReset);
	}
}

function calculateScore() {
	let total = 0;
	let answered = 0;

	for (let i = 1; i <= DAST_CONFIG.totalItems; i += 1) {
		const selected = document.querySelector(`input[name="q${i}"]:checked`);
		if (selected) {
			answered += 1;
			total += parseInt(selected.value, 10);
		}
	}

	return { score: total, answered };
}

function updateProgress(answered) {
	const progressBar = document.getElementById('progressBar');
	const progressText = document.getElementById('progressText');
	const answeredCount = document.getElementById('answeredCount');
	const pendingCount = document.getElementById('pendingCount');

	if (!progressBar || !progressText) return;

	const percentage = Math.round((answered / DAST_CONFIG.totalItems) * 100);
	progressBar.style.width = `${percentage}%`;
	progressBar.setAttribute('aria-valuenow', String(answered));
	progressBar.className = 'progress-bar';

	if (percentage === 0) {
		progressBar.classList.add('bg-secondary-subtle');
	} else if (percentage < 50) {
		progressBar.classList.add('bg-warning');
	} else if (percentage < 100) {
		progressBar.classList.add('bg-info');
	} else {
		progressBar.classList.add('bg-success');
	}

	progressText.textContent = `${answered}/${DAST_CONFIG.totalItems}`;

	if (answeredCount) {
		answeredCount.textContent = `${answered} respondidas`;
	}

	if (pendingCount) {
		const pending = DAST_CONFIG.totalItems - answered;
		pendingCount.textContent = `${pending} pendientes`;
	}
}

function updateResults(score, answered) {
	const severityBadge = document.getElementById('severityBadge');
	const interpretationText = document.getElementById('interpretationText');
	const actionText = document.getElementById('actionText');
	const printScore = document.getElementById('printScore');
	const printSeverity = document.getElementById('printSeverity');
	const printInterpretation = document.getElementById('printInterpretation');

	if (!severityBadge || !interpretationText || !actionText) return;

	const pending = DAST_CONFIG.totalItems - answered;

	document.getElementById('dastScore').textContent = score;

	if (answered === 0) {
		severityBadge.textContent = 'Sin datos';
		severityBadge.className = 'severity-badge severity-none';
		interpretationText.textContent = 'Complete el cuestionario para generar la interpretación automática.';
		actionText.textContent = 'La sugerencia aparecerá una vez respondidos todos los ítems.';
		toggleBlocks(riskBlockIds);
		toggleBlocks(actionBlockIds);
		updatePrintSummary({ score, severityLabel: 'Sin datos', interpretation: interpretationText.textContent });
		updateChart(score, 'none');
		dastState.severityKey = 'none';
		return;
	}

	if (pending > 0) {
		severityBadge.textContent = 'En progreso';
		severityBadge.className = 'severity-badge severity-low';
		interpretationText.textContent = `Quedan ${pending} ítems por responder. Finalice el cuestionario para obtener una interpretación completa.`;
		actionText.textContent = 'Responda las preguntas restantes para visualizar recomendaciones personalizadas.';
		toggleBlocks(riskBlockIds);
		toggleBlocks(actionBlockIds);
		updatePrintSummary({
			score,
			severityLabel: 'En progreso',
			interpretation: 'Interpretación pendiente: cuestionario incompleto.'
		});
		updateChart(score, 'low');
		dastState.severityKey = 'low';
		return;
	}

	const severity = resolveSeverity(score);
	severityBadge.textContent = severity.label;
	severityBadge.className = `severity-badge ${severity.badgeClass}`;
	interpretationText.textContent = severity.summary;
	actionText.textContent = severity.actionText;

	toggleBlocks(riskBlockIds, severity.riskBlockId);
	toggleBlocks(actionBlockIds, severity.actionBlockId);

	updatePrintSummary({
		score,
		severityLabel: severity.label,
		interpretation: severity.printText
	});

	updateChart(score, severity.key);
	dastState.severityKey = severity.key;
}

function resolveSeverity(score) {
	return (
		DAST_CONFIG.severityLevels.find(level => score >= level.min && score <= level.max) ||
		DAST_CONFIG.severityLevels[DAST_CONFIG.severityLevels.length - 1]
	);
}

function toggleBlocks(ids, activeId = null) {
	ids.forEach(id => {
		const element = document.getElementById(id);
		if (!element) return;
		if (activeId === id) {
			element.classList.remove('d-none');
		} else {
			element.classList.add('d-none');
		}
	});
}

function updatePrintSummary({ score, severityLabel, interpretation }) {
	const scoreEl = document.getElementById('printScore');
	const severityEl = document.getElementById('printSeverity');
	const interpretationEl = document.getElementById('printInterpretation');

	if (scoreEl) scoreEl.textContent = score;
	if (severityEl) severityEl.textContent = severityLabel;
	if (interpretationEl) interpretationEl.textContent = interpretation;
}

function updatePrintField(fieldId) {
	const element = document.getElementById(fieldId);
	const targetId = patientPrintMap[fieldId];
	const target = document.getElementById(targetId);
	if (!element || !target) return;

	let value = element.value ? element.value.trim() : '';

	if (fieldId === 'patientSetting' && value) {
		value = settingLabels[value] || value;
	}

	if (fieldId === 'patientDate' && value) {
		value = formatDate(value);
	}

	target.textContent = value || '________________';
}

function formatDate(input) {
	const date = new Date(input);
	if (Number.isNaN(date.getTime())) return input;
	const day = String(date.getDate()).padStart(2, '0');
	const month = String(date.getMonth() + 1).padStart(2, '0');
	const year = date.getFullYear();
	return `${day}/${month}/${year}`;
}

function initialiseChart() {
	const canvas = document.getElementById('dastChart');
	if (!canvas) return;

	const themeColors = getChartThemeColors('none');

	dastChartInstance = new Chart(canvas.getContext('2d'), {
		type: 'doughnut',
		data: {
			labels: ['Puntos obtenidos', 'Restante'],
			datasets: [
				{
					data: [0, DAST_CONFIG.maxScore],
					backgroundColor: [themeColors.primary, themeColors.secondary],
					borderColor: [themeColors.primaryBorder, themeColors.secondaryBorder],
					borderWidth: 1.5,
					hoverOffset: 6,
					cutout: '62%'
				}
			]
		},
		options: {
			responsive: true,
			maintainAspectRatio: false,
			plugins: {
				legend: { display: false },
				tooltip: {
					backgroundColor: themeColors.tooltipBg,
					titleColor: themeColors.tooltipText,
					bodyColor: themeColors.tooltipText,
					callbacks: {
						label: context => {
							const label = context.label || '';
							return `${label}: ${context.formattedValue}`;
						}
					}
				},
				title: {
					display: true,
					text: 'Distribución de puntaje',
					color: themeColors.titleColor,
					font: { size: 15, weight: '600' }
				}
			}
		}
	});
}

function updateChart(score, severityKey) {
	if (!dastChartInstance) return;

	const themeColors = getChartThemeColors(severityKey);
	const dataset = dastChartInstance.data.datasets[0];

	dataset.data = [score, Math.max(0, DAST_CONFIG.maxScore - score)];
	dataset.backgroundColor = [themeColors.primary, themeColors.secondary];
	dataset.borderColor = [themeColors.primaryBorder, themeColors.secondaryBorder];

	const options = dastChartInstance.options.plugins;
	options.title.color = themeColors.titleColor;
	options.tooltip.backgroundColor = themeColors.tooltipBg;
	options.tooltip.titleColor = themeColors.tooltipText;
	options.tooltip.bodyColor = themeColors.tooltipText;

	dastChartInstance.update('none');
}

function getChartThemeColors(severityKey) {
	const theme = document.documentElement.getAttribute('data-theme') || 'dark';

	const severityPalette = {
		none: '#10b981',
		low: '#fbbf24',
		moderate: '#f97316',
		high: '#ef4444'
	};

	const basePrimary = severityPalette[severityKey] || severityPalette.none;
	const isLight = theme === 'light';

	return {
		primary: basePrimary,
		secondary: isLight ? 'rgba(15, 23, 42, 0.08)' : 'rgba(255, 255, 255, 0.12)',
		primaryBorder: isLight ? shadeColor(basePrimary, -12) : shadeColor(basePrimary, -6),
		secondaryBorder: isLight ? 'rgba(15, 23, 42, 0.15)' : 'rgba(255, 255, 255, 0.18)',
		tooltipBg: isLight ? 'rgba(15, 23, 42, 0.9)' : 'rgba(15, 23, 42, 0.75)',
		tooltipText: isLight ? '#f8fafc' : '#e2e8f0',
		titleColor: isLight ? 'rgba(15, 23, 42, 0.85)' : '#f8fafc'
	};
}

function shadeColor(hexColor, percent) {
	const num = parseInt(hexColor.replace('#', ''), 16);
	const amt = Math.round(2.55 * percent);
	const r = (num >> 16) + amt;
	const g = ((num >> 8) & 0x00ff) + amt;
	const b = (num & 0x0000ff) + amt;

	const newColor = `#${(
		0x1000000 +
		(r < 255 ? (r < 0 ? 0 : r) : 255) * 0x10000 +
		(g < 255 ? (g < 0 ? 0 : g) : 255) * 0x100 +
		(b < 255 ? (b < 0 ? 0 : b) : 255)
	)
		.toString(16)
		.slice(1)}`;
	return newColor;
}

function handlePrintRequest() {
	if (dastState.answered < DAST_CONFIG.totalItems) {
		showToast({
			title: 'Cuestionario incompleto',
			message: 'Algunos ítems siguen pendientes. El informe se imprimirá con interpretación parcial.',
			variant: 'warning'
		});
	}
	window.print();
}

function handleReset() {
	const confirmation = window.confirm('¿Desea reiniciar el cuestionario DAST-10? Se perderán las respuestas y datos ingresados.');
	if (!confirmation) return;

	const form = document.getElementById('dastForm');
	if (form) form.reset();

	Object.keys(patientPrintMap).forEach(fieldId => {
		const element = document.getElementById(fieldId);
		if (!element) return;
		if (element.type === 'date') {
			element.value = '';
		} else if (element.tagName === 'SELECT') {
			element.selectedIndex = 0;
		} else {
			element.value = '';
		}
		updatePrintField(fieldId);
	});

	initialisePatientSection();

	dastState = { score: 0, answered: 0, severityKey: 'none' };
	updateProgress(0);
	updateResults(0, 0);
	showToast({ title: 'Cuestionario reiniciado', message: 'Puede iniciar una nueva administración del DAST-10.', variant: 'info' });
}

function showToast({ title, message, variant = 'info', delay = 4200 }) {
	const container = document.getElementById('toast-container');
	if (!container || !window.bootstrap?.Toast) return;

	const toastEl = document.createElement('div');
	toastEl.className = `toast align-items-center text-bg-${variant} border-0 shadow`;
	toastEl.setAttribute('role', 'alert');
	toastEl.setAttribute('aria-live', 'assertive');
	toastEl.setAttribute('aria-atomic', 'true');

	toastEl.innerHTML = `
		<div class="d-flex">
			<div class="toast-body">
				<strong class="d-block mb-1">${title}</strong>
				<span>${message}</span>
			</div>
			<button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Cerrar"></button>
		</div>
	`;

	container.appendChild(toastEl);
	const toast = new bootstrap.Toast(toastEl, { delay });
	toast.show();
	toastEl.addEventListener('hidden.bs.toast', () => toastEl.remove());
}

document.addEventListener('themechange', () => {
	if (!dastChartInstance) return;
	updateChart(dastState.score, dastState.severityKey);
});

/* ============================================================
   HCPE Voice Controls and Age Calculation Functions
   ============================================================ */

let recognition = null;
let isListening = false;
let selectedVoice = null;

// Inicializar reconocimiento de voz
function inicializarReconocimiento() {
	if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
		console.warn('Reconocimiento de voz no soportado en este navegador');
		return null;
	}

	const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
	recognition = new SpeechRecognition();
	recognition.continuous = false;
	recognition.interimResults = false;
	recognition.lang = 'es-ES'; // Español de España

	recognition.onstart = function() {
		isListening = true;
		showToast({
			title: 'Escuchando...',
			message: 'Hable claramente. El reconocimiento se detendrá automáticamente.',
			variant: 'info'
		});
	};

	recognition.onresult = function(event) {
		const transcript = event.results[0][0].transcript;
		const activeElement = document.activeElement;

		if (activeElement && activeElement.tagName === 'TEXTAREA') {
			activeElement.value += (activeElement.value ? ' ' : '') + transcript;
			activeElement.dispatchEvent(new Event('input', { bubbles: true }));
		}
	};

	recognition.onend = function() {
		isListening = false;
		showToast({
			title: 'Reconocimiento completado',
			message: 'El texto ha sido agregado al campo activo.',
			variant: 'success',
			delay: 2000
		});
	};

	recognition.onerror = function(event) {
		isListening = false;
		showToast({
			title: 'Error de reconocimiento',
			message: 'No se pudo procesar el audio. Intente nuevamente.',
			variant: 'danger'
		});
		console.error('Error de reconocimiento:', event.error);
	};

	return recognition;
}

// Función para iniciar dictado
function iniciarDictado(textareaId) {
	if (isListening) {
		showToast({
			title: 'Ya escuchando',
			message: 'Detenga el reconocimiento actual antes de iniciar uno nuevo.',
			variant: 'warning'
		});
		return;
	}

	if (!recognition) {
		recognition = inicializarReconocimiento();
	}

	const textarea = document.getElementById(textareaId);
	if (textarea) {
		textarea.focus();
	}

	try {
		recognition.start();
	} catch (error) {
		console.error('Error al iniciar reconocimiento:', error);
		showToast({
			title: 'Error',
			message: 'No se pudo iniciar el reconocimiento de voz.',
			variant: 'danger'
		});
	}
}

// Función para leer texto en voz alta
function leer(textareaId) {
	const textarea = document.getElementById(textareaId);
	if (!textarea || !textarea.value.trim()) {
		showToast({
			title: 'Sin contenido',
			message: 'El campo está vacío. Escriba algo para poder leerlo.',
			variant: 'warning'
		});
		return;
	}

	if (!('speechSynthesis' in window)) {
		showToast({
			title: 'No soportado',
			message: 'La síntesis de voz no está disponible en este navegador.',
			variant: 'warning'
		});
		return;
	}

	// Cancelar cualquier síntesis en curso
	speechSynthesis.cancel();

	const utterance = new SpeechSynthesisUtterance(textarea.value);

	// Configurar voz si está seleccionada
	if (selectedVoice) {
		utterance.voice = selectedVoice;
	} else {
		// Intentar seleccionar una voz en español
		const voices = speechSynthesis.getVoices();
		const spanishVoice = voices.find(voice => voice.lang.startsWith('es'));
		if (spanishVoice) {
			utterance.voice = spanishVoice;
		}
	}

	utterance.lang = 'es-ES';
	utterance.rate = 0.9;
	utterance.pitch = 1;
	utterance.volume = 0.8;

	utterance.onstart = function() {
		showToast({
			title: 'Leyendo...',
			message: 'Reproduciendo el contenido del campo.',
			variant: 'info',
			delay: 1500
		});
	};

	utterance.onend = function() {
		showToast({
			title: 'Lectura completada',
			message: 'El contenido ha sido leído completamente.',
			variant: 'success',
			delay: 2000
		});
	};

	utterance.onerror = function(event) {
		showToast({
			title: 'Error de síntesis',
			message: 'No se pudo reproducir el audio.',
			variant: 'danger'
		});
		console.error('Error de síntesis:', event.error);
	};

	speechSynthesis.speak(utterance);
}

// Función para calcular edad
function calcularEdad(fechaNacimiento) {
	const fechaNac = new Date(fechaNacimiento);
	const hoy = new Date();

	if (isNaN(fechaNac.getTime())) {
		console.warn('Fecha de nacimiento inválida');
		return;
	}

	let edad = hoy.getFullYear() - fechaNac.getFullYear();
	const mesActual = hoy.getMonth();
	const mesNac = fechaNac.getMonth();

	if (mesActual < mesNac || (mesActual === mesNac && hoy.getDate() < fechaNac.getDate())) {
		edad--;
	}

	const edadInput = document.querySelector('input[name="edad"]');
	if (edadInput) {
		edadInput.value = edad;
	}

	return edad;
}

// Inicializar voces disponibles para el selector
function inicializarVoces() {
	if (!('speechSynthesis' in window)) return;

	const vozSelect = document.getElementById('vozSelect');
	if (!vozSelect) return;

	function cargarVoces() {
		const voices = speechSynthesis.getVoices();
		const spanishVoices = voices.filter(voice => voice.lang.startsWith('es'));

		vozSelect.innerHTML = '<option value="">Seleccionar voz...</option>';

		spanishVoices.forEach((voice, index) => {
			const option = document.createElement('option');
			option.value = index;
			option.textContent = `${voice.name} (${voice.lang})`;
			option.dataset.voiceIndex = index;
			vozSelect.appendChild(option);
		});

		if (spanishVoices.length > 0 && !selectedVoice) {
			selectedVoice = spanishVoices[0];
			vozSelect.value = '0';
		}
	}

	cargarVoces();

	if (speechSynthesis.onvoiceschanged !== undefined) {
		speechSynthesis.onvoiceschanged = cargarVoces;
	}

	vozSelect.addEventListener('change', function() {
		const voices = speechSynthesis.getVoices();
		const selectedIndex = parseInt(this.value);
		if (!isNaN(selectedIndex) && voices[selectedIndex]) {
			selectedVoice = voices[selectedIndex];
		}
	});
}

// Inicializar funcionalidades de HCPE al cargar la página
document.addEventListener('DOMContentLoaded', function() {
	// Inicializar reconocimiento de voz
	inicializarReconocimiento();

	// Inicializar selector de voces
	inicializarVoces();

	// Configurar event listeners para campos de fecha de nacimiento
	const fechaNacimientoInputs = document.querySelectorAll('input[name="fechaNacimiento"]');
	fechaNacimientoInputs.forEach(input => {
		input.addEventListener('change', function() {
			calcularEdad(this.value);
		});
	});
});
