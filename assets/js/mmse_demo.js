/**
 * MMSE Demo – Evaluación cognitiva digital
 * Autor: Dr. Mauricio Villamandos · Adaptación frontend moderna
 */

const MMSE_CONFIG = {
	totalItems: 30,
	domains: {
		orientacionTemporal: {
			label: 'Orientación temporal',
			max: 5,
			type: 'items',
			items: ['year', 'season', 'day', 'month', 'weekday']
		},
		orientacionEspacial: {
			label: 'Orientación espacial',
			max: 5,
			type: 'items',
			items: ['place', 'floor', 'city', 'province', 'country']
		},
		memoriaInmediata: {
			label: 'Memoria inmediata',
			max: 3,
			type: 'group',
			groups: [
				['peseta', 'caballo', 'manzana'],
				['balon', 'bandera', 'arbol']
			]
		},
		atencionCalculo: {
			label: 'Atención / Cálculo',
			max: 5,
			type: 'group',
			groups: [
				['calc100', 'calc93', 'calc86', 'calc79', 'calc72'],
				['spellO', 'spellD', 'spellN', 'spellU', 'spellM']
			]
		},
		recuerdoDiferido: {
			label: 'Recuerdo diferido',
			max: 3,
			type: 'group',
			groups: [
				['recPeseta', 'recCaballo', 'recManzana'],
				['recBalon', 'recBandera', 'recArbol']
			]
		},
		lenguaje: {
			label: 'Lenguaje y praxias',
			max: 9,
			type: 'items',
			items: ['namingPencil', 'namingWatch', 'repetition', 'command1', 'command2', 'command3', 'reading', 'writing', 'copy']
		}
	},
	severityLevels: [
		{
			key: 'normal',
			min: 27,
			max: 30,
			label: 'Rendimiento normal',
			badgeClass: 'severity-normal',
			summary: 'No se observan indicadores de deterioro cognitivo relevante. Mantener controles periódicos y estimulación cognitiva.',
			recommendations: [
				'Continuar seguimiento anual según factores de riesgo.',
				'Educar en hábitos protectores: actividad física, socialización, nutrición.'
			],
			printText: 'Rendimiento normal. Se recomienda continuar con controles periódicos y refuerzo de hábitos saludables.'
		},
		{
			key: 'mild',
			min: 21,
			max: 26,
			label: 'Deterioro leve',
			badgeClass: 'severity-mild',
			summary: 'Posible deterioro cognitivo leve. Requiere correlacionar con funcionalidad e historia clínica. Recomendar estudios complementarios.',
			recommendations: [
				'Derivar a evaluación neuropsicológica ampliada.',
				'Coordinar con familia para monitorear actividades instrumentales de la vida diaria.'
			],
			printText: 'Deterioro cognitivo leve. Recomendadas evaluaciones complementarias y seguimiento estrecho.'
		},
		{
			key: 'moderate',
			min: 11,
			max: 20,
			label: 'Deterioro moderado',
			badgeClass: 'severity-moderate',
			summary: 'Compromiso cognitivo moderado. Probable impacto en la funcionalidad. Urge plan de abordaje interdisciplinario.',
			recommendations: [
				'Planificar intervención interdisciplinaria (neurología, neuropsicología, trabajo social).',
				'Evaluar criterios de seguridad: medicación, finanzas, conducción.'
			],
			printText: 'Deterioro cognitivo moderado. Se sugiere plan de abordaje interdisciplinario y monitoreo funcional intensivo.'
		},
		{
			key: 'severe',
			min: 0,
			max: 10,
			label: 'Deterioro severo',
			badgeClass: 'severity-severe',
			summary: 'Alto compromiso cognitivo. Indispensable evaluación neurológica urgente y contención familiar estructurada.',
			recommendations: [
				'Implementar plan de seguridad y soporte familiar permanente.',
				'Considerar dispositivos de mayor complejidad asistencial.'
			],
			printText: 'Deterioro cognitivo severo. Requiere abordaje urgente y soporte familiar intensivo.'
		}
	]
};

const PATIENT_PRINT_MAP = {
	patientName: 'printName',
	patientBirth: 'printBirth',
	patientDate: 'printDate',
	patientGender: 'printGender',
	patientEducation: 'printEducation',
	patientSetting: 'printSetting',
	patientProfessional: 'printProfessional',
	patientNotes: 'printNotes'
};

const SETTING_LABELS = {
	consultorio: 'Consultorio externo',
	'hospital-dia': 'Hospital de día',
	internacion: 'Internación',
	urgencia: 'Guardia / Urgencias',
	domicilio: 'Visita domiciliaria'
};

const PROGRESS_MAPPING = [
	['year'], ['season'], ['day'], ['month'], ['weekday'],
	['place'], ['floor'], ['city'], ['province'], ['country'],
	['peseta', 'balon'], ['caballo', 'bandera'], ['manzana', 'arbol'],
	['calc100', 'spellO'], ['calc93', 'spellD'], ['calc86', 'spellN'], ['calc79', 'spellU'], ['calc72', 'spellM'],
	['recPeseta', 'recBalon'], ['recCaballo', 'recBandera'], ['recManzana', 'recArbol'],
	['namingPencil'], ['namingWatch'], ['repetition'],
	['command1'], ['command2'], ['command3'],
	['reading'], ['writing'], ['copy']
];

let mmseChartInstance = null;
let signaturePad = null;
let signatureCtx = null;
let isDrawingSignature = false;
let lastSignaturePoint = null;
let drawingDataUrl = '';

document.addEventListener('DOMContentLoaded', () => {
	if (!document.getElementById('mmseForm')) return;

	initialisePatientSection();
	initialiseQuestionnaire();
	initialiseMultimedia();
	initialiseSignaturePad();
	initialiseChart();

	updateAll();
});

document.addEventListener('themechange', () => {
	if (!mmseChartInstance) return;
	updateChartAppearance(getCurrentResults());
});

function initialisePatientSection() {
	const evaluationDate = document.getElementById('patientDate');
	if (evaluationDate && !evaluationDate.value) {
		evaluationDate.value = new Date().toISOString().split('T')[0];
	}

	Object.keys(PATIENT_PRINT_MAP).forEach(fieldId => {
		const input = document.getElementById(fieldId);
		if (!input) return;

		if (!input.dataset.listenerBound) {
			const eventType = input.tagName === 'SELECT' || input.type === 'date' ? 'change' : 'input';
			input.addEventListener(eventType, () => syncPatientField(fieldId));
			input.dataset.listenerBound = 'true';
		}

		syncPatientField(fieldId);
	});
}

function initialiseQuestionnaire() {
	const optionInputs = document.querySelectorAll('.option-input');
	optionInputs.forEach(input => {
		input.addEventListener('change', () => updateAll());
	});

	const printButton = document.getElementById('printButton');
	if (printButton) {
		printButton.addEventListener('click', handlePrint);
	}

	const resetButton = document.getElementById('resetButton');
	if (resetButton) {
		resetButton.addEventListener('click', handleReset);
	}

	const wordButton = document.getElementById('generateWord');
	if (wordButton) {
		wordButton.addEventListener('click', exportToWord);
	}

	const pdfButton = document.getElementById('generatePdf');
	if (pdfButton) {
		pdfButton.addEventListener('click', exportToPdf);
	}
}

function initialiseMultimedia() {
	const drawingUpload = document.getElementById('drawingUpload');
	if (drawingUpload) {
		drawingUpload.addEventListener('change', handleDrawingUpload);
	}

	const downloadSignatureBtn = document.getElementById('downloadSignature');
	if (downloadSignatureBtn) {
		downloadSignatureBtn.addEventListener('click', downloadSignature);
	}

	const clearSignatureBtn = document.getElementById('clearSignature');
	if (clearSignatureBtn) {
		clearSignatureBtn.addEventListener('click', clearSignature);
	}
}

function initialiseSignaturePad() {
	signaturePad = document.getElementById('signaturePad');
	if (!signaturePad) return;

	signatureCtx = signaturePad.getContext('2d');
	signatureCtx.lineWidth = 2.4;
	signatureCtx.lineCap = 'round';
	signatureCtx.lineJoin = 'round';
	signatureCtx.strokeStyle = '#f8fafc';

	const start = event => {
		isDrawingSignature = true;
		const point = getCanvasCoordinates(event);
		signatureCtx.beginPath();
		signatureCtx.moveTo(point.x, point.y);
		lastSignaturePoint = point;
	};

	const draw = event => {
		if (!isDrawingSignature) return;
		event.preventDefault();
		const point = getCanvasCoordinates(event);
		signatureCtx.lineTo(point.x, point.y);
		signatureCtx.stroke();
		lastSignaturePoint = point;
	};

	const end = () => {
		if (!isDrawingSignature) return;
		isDrawingSignature = false;
		lastSignaturePoint = null;
		syncSignatureToPrint();
	};

	signaturePad.addEventListener('mousedown', start);
	signaturePad.addEventListener('mousemove', draw);
	signaturePad.addEventListener('mouseup', end);
	signaturePad.addEventListener('mouseleave', end);

	signaturePad.addEventListener('touchstart', start, { passive: true });
	signaturePad.addEventListener('touchmove', draw, { passive: false });
	signaturePad.addEventListener('touchend', end);
}

function initialiseChart() {
	const canvas = document.getElementById('mmseChart');
	if (!canvas) return;

	const colors = getChartThemeColors('normal');
	mmseChartInstance = new Chart(canvas.getContext('2d'), {
		type: 'doughnut',
		data: {
			labels: ['Puntos obtenidos', 'Restante'],
			datasets: [
				{
					data: [0, MMSE_CONFIG.totalItems],
					backgroundColor: [colors.primary, colors.secondary],
					borderColor: [colors.primaryBorder, colors.secondaryBorder],
					borderWidth: 1.5,
					cutout: '60%'
				}
			]
		},
		options: {
			responsive: true,
			maintainAspectRatio: false,
			plugins: {
				legend: { display: false },
				tooltip: {
					backgroundColor: colors.tooltipBg,
					titleColor: colors.tooltipText,
					bodyColor: colors.tooltipText,
					callbacks: {
						label: context => `${context.label}: ${context.formattedValue}`
					}
				},
				title: {
					display: true,
					text: 'Distribución de puntaje',
					color: colors.titleColor,
					font: { size: 15, weight: '600' }
				}
			}
		}
	});
}

function updateAll() {
	const results = getCurrentResults();
	updateProgress(results);
	updateResultsPanel(results);
	updateChart(results);
	updatePrintSummary(results);
}

function getCurrentResults() {
	const domainResults = {};
	let totalScore = 0;
	let totalAnswered = 0;

	Object.entries(MMSE_CONFIG.domains).forEach(([key, config]) => {
		if (config.type === 'items') {
			let domainScore = 0;
			let domainAnswered = 0;

			config.items.forEach(name => {
				const value = getSelectedValue(name);
				if (value !== null) {
					domainAnswered += 1;
					domainScore += value;
				}
			});

			domainResults[key] = {
				label: config.label,
				score: domainScore,
				answered: domainAnswered,
				max: config.max,
				selectedGroup: 0
			};

			totalScore += domainScore;
			totalAnswered += domainAnswered;
		} else if (config.type === 'group') {
			let bestScore = -1;
			let bestAnswered = 0;
			let selectedGroup = 0;

			config.groups.forEach((groupItems, index) => {
				let groupScore = 0;
				let groupAnswered = 0;

				groupItems.forEach(name => {
					const value = getSelectedValue(name);
					if (value !== null) {
						groupAnswered += 1;
						groupScore += value;
					}
				});

				if (groupScore > bestScore || (groupScore === bestScore && groupAnswered > bestAnswered)) {
					bestScore = groupScore;
					bestAnswered = groupAnswered;
					selectedGroup = index;
				}
			});

			if (bestScore < 0) {
				bestScore = 0;
				bestAnswered = 0;
			}

			domainResults[key] = {
				label: config.label,
				score: bestScore,
				answered: bestAnswered,
				max: config.max,
				selectedGroup
			};

			totalScore += bestScore;
			totalAnswered += bestAnswered;
		}
	});

	const progressAnswered = calculateProgressAnswered();
	const pending = Math.max(0, MMSE_CONFIG.totalItems - progressAnswered);

	return {
		totalScore,
		totalAnswered: progressAnswered,
		pending,
		domainResults
	};
}

function calculateProgressAnswered() {
	let answered = 0;

	PROGRESS_MAPPING.forEach(groupNames => {
		const hasSelection = groupNames.some(name => getSelectedValue(name) !== null);
		if (hasSelection) answered += 1;
	});

	return Math.min(answered, MMSE_CONFIG.totalItems);
}

function getSelectedValue(name) {
	const input = document.querySelector(`input[name="${name}"]:checked`);
	if (!input) return null;
	const value = parseInt(input.value, 10);
	return Number.isNaN(value) ? null : value;
}

function updateProgress({ totalAnswered, pending }) {
	const progressBar = document.getElementById('progressBar');
	const progressText = document.getElementById('progressText');
	const answeredCount = document.getElementById('answeredCount');
	const pendingCount = document.getElementById('pendingCount');

	if (!progressBar || !progressText) return;

	const percentage = Math.round((totalAnswered / MMSE_CONFIG.totalItems) * 100);
	progressBar.style.width = `${percentage}%`;
	progressBar.setAttribute('aria-valuenow', String(totalAnswered));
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

	progressText.textContent = `${totalAnswered}/${MMSE_CONFIG.totalItems}`;
	if (answeredCount) answeredCount.textContent = `${totalAnswered} ítems puntuados`;
	if (pendingCount) pendingCount.textContent = `${pending} sin completar`;
}

function updateResultsPanel({ totalScore, totalAnswered, pending, domainResults }) {
	const badge = document.getElementById('severityBadge');
	const scoreEl = document.getElementById('totalScore');
	const interpretationText = document.getElementById('interpretationText');
	const interpretationDetails = document.getElementById('interpretationDetails');
	const domainList = document.getElementById('domainList');

	if (!badge || !scoreEl || !interpretationText || !interpretationDetails || !domainList) return;

	scoreEl.textContent = totalScore;
	interpretationDetails.innerHTML = '';
	domainList.innerHTML = '';

	if (totalAnswered === 0) {
		badge.textContent = 'Sin puntuar';
		badge.className = 'severity-badge severity-neutral';
		interpretationText.textContent = 'Complete la escala para generar la interpretación automática.';
		return;
	}

	if (pending > 0) {
		badge.textContent = 'En progreso';
		badge.className = 'severity-badge severity-mild';
		interpretationText.textContent = `Quedan ${pending} ítems por evaluar. Finalice el MMSE para obtener una clasificación completa.`;
		appendInterpretationDetail(interpretationDetails, 'Priorice completar los ítems faltantes. La interpretación se ajustará automáticamente.');
	} else {
		const severity = resolveSeverity(totalScore);
		badge.textContent = severity.label;
		badge.className = `severity-badge ${severity.badgeClass}`;
		interpretationText.textContent = severity.summary;
		severity.recommendations.forEach(rec => appendInterpretationDetail(interpretationDetails, rec));
	}

	Object.entries(domainResults).forEach(([key, result]) => {
		const percent = result.max ? Math.round((result.score / result.max) * 100) : 0;
		const li = document.createElement('li');
		li.className = 'domain-item';
		li.innerHTML = `
			<div class="domain-item__label">
				<strong>${result.label}</strong>
				<span class="small text-muted">${result.score}/${result.max} puntos</span>
			</div>
			<span class="domain-item__badge">${percent}%</span>
		`;
		domainList.appendChild(li);
	});
}

function appendInterpretationDetail(container, text) {
	const item = document.createElement('div');
	item.className = 'text-muted small';
	item.innerHTML = `<i class="bi bi-check-circle me-2 text-primary"></i>${text}`;
	container.appendChild(item);
}

function resolveSeverity(score) {
	return MMSE_CONFIG.severityLevels.find(level => score >= level.min && score <= level.max) || MMSE_CONFIG.severityLevels[0];
}

function updateChart(results) {
	if (!mmseChartInstance) return;
	const severity = results.pending > 0 ? MMSE_CONFIG.severityLevels[1] : resolveSeverity(results.totalScore);
	const colors = getChartThemeColors(severity.key);
	const dataset = mmseChartInstance.data.datasets[0];

	dataset.data = [results.totalScore, Math.max(0, MMSE_CONFIG.totalItems - results.totalScore)];
	dataset.backgroundColor = [colors.primary, colors.secondary];
	dataset.borderColor = [colors.primaryBorder, colors.secondaryBorder];

	const options = mmseChartInstance.options.plugins;
	options.title.color = colors.titleColor;
	options.tooltip.backgroundColor = colors.tooltipBg;
	options.tooltip.titleColor = colors.tooltipText;
	options.tooltip.bodyColor = colors.tooltipText;

	mmseChartInstance.update('none');
}

function updateChartAppearance(results) {
	updateChart(results);
}

function getChartThemeColors(severityKey) {
	const theme = document.documentElement.getAttribute('data-theme') || 'dark';

	const severityPalette = {
		normal: '#22c55e',
		mild: '#fbbf24',
		moderate: '#fb923c',
		severe: '#ef4444'
	};

	const base = severityPalette[severityKey] || '#8a7bff';
	const isLight = theme === 'light';

	return {
		primary: base,
		secondary: isLight ? 'rgba(15, 23, 42, 0.08)' : 'rgba(255, 255, 255, 0.12)',
		primaryBorder: shadeColor(base, -10),
		secondaryBorder: isLight ? 'rgba(15, 23, 42, 0.18)' : 'rgba(255, 255, 255, 0.14)',
		tooltipBg: isLight ? 'rgba(15, 23, 42, 0.9)' : 'rgba(15, 23, 42, 0.75)',
		tooltipText: isLight ? '#f8fafc' : '#e2e8f0',
		titleColor: isLight ? 'rgba(15, 23, 42, 0.85)' : '#f8fafc'
	};
}

function shadeColor(hex, percent) {
	const num = parseInt(hex.replace('#', ''), 16);
	const amt = Math.round(2.55 * percent);
	const r = (num >> 16) + amt;
	const g = ((num >> 8) & 0x00ff) + amt;
	const b = (num & 0x0000ff) + amt;

	return `#${(
		0x1000000 +
		(clamp(r, 0, 255) << 16) +
		(clamp(g, 0, 255) << 8) +
		clamp(b, 0, 255)
	)
		.toString(16)
		.slice(1)}`;
}

function clamp(value, min, max) {
	return Math.min(Math.max(value, min), max);
}

function syncPatientField(fieldId) {
	const input = document.getElementById(fieldId);
	const targetId = PATIENT_PRINT_MAP[fieldId];
	const target = document.getElementById(targetId);
	if (!input || !target) return;

	let value = input.value.trim();

	if (fieldId === 'patientSetting' && value) {
		value = SETTING_LABELS[value] || value;
	}

	if ((fieldId === 'patientBirth' || fieldId === 'patientDate') && value) {
		value = formatDate(value);
	}

	if (!value) {
		target.textContent = '________________';
		if (fieldId === 'patientNotes') {
			target.textContent = '________________';
		}
		return;
	}

	target.textContent = value;
}

function formatDate(dateString) {
	const date = new Date(dateString);
	if (Number.isNaN(date.getTime())) return dateString;
	const day = String(date.getDate()).padStart(2, '0');
	const month = String(date.getMonth() + 1).padStart(2, '0');
	const year = date.getFullYear();
	return `${day}/${month}/${year}`;
}

function updatePrintSummary(results) {
	const printScore = document.getElementById('printScore');
	const printSeverity = document.getElementById('printSeverity');
	const printInterpretation = document.getElementById('printInterpretation');
	const printDomains = document.getElementById('printDomains');

	if (!printScore || !printSeverity || !printInterpretation || !printDomains) return;

	printScore.textContent = results.totalScore;

	if (results.totalAnswered < MMSE_CONFIG.totalItems) {
		printSeverity.textContent = 'Evaluación incompleta';
		printInterpretation.textContent = 'Hay ítems pendientes de puntuar. Recomienda completarlos antes de emitir informe definitivo.';
	} else {
		const severity = resolveSeverity(results.totalScore);
		printSeverity.textContent = severity.label;
		printInterpretation.textContent = severity.printText;
	}

	printDomains.innerHTML = '';
	Object.values(results.domainResults).forEach(domain => {
		const li = document.createElement('li');
		li.textContent = `${domain.label}: ${domain.score}/${domain.max} puntos`;
		printDomains.appendChild(li);
	});

	const notesInput = document.getElementById('patientNotes');
	const notesTarget = document.getElementById('printNotes');
	if (notesTarget) {
		const value = notesInput ? notesInput.value.trim() : '';
		notesTarget.textContent = value || '________________';
	}

	const printDrawing = document.getElementById('printDrawing');
	const drawingPlaceholder = document.getElementById('printDrawingPlaceholder');
	if (printDrawing && drawingPlaceholder) {
		if (drawingDataUrl) {
			printDrawing.src = drawingDataUrl;
			printDrawing.classList.remove('d-none');
			drawingPlaceholder.classList.add('d-none');
		} else {
			printDrawing.src = '';
			printDrawing.classList.add('d-none');
			drawingPlaceholder.classList.remove('d-none');
		}
	}

	syncSignatureToPrint();
}

function handleDrawingUpload(event) {
	const file = event.target.files?.[0];
	const preview = document.getElementById('drawingPreview');
	const placeholder = document.getElementById('drawingPlaceholder');
	if (!file || !preview || !placeholder) {
		drawingDataUrl = '';
		return;
	}

	const reader = new FileReader();
	reader.onload = e => {
		drawingDataUrl = e.target?.result || '';
		preview.src = drawingDataUrl;
		preview.classList.remove('d-none');
		placeholder.classList.add('d-none');
		updatePrintSummary(getCurrentResults());
	};
	reader.readAsDataURL(file);
}

function syncSignatureToPrint() {
	if (!signaturePad || !signatureCtx) return;
	const signatureDataUrl = signaturePad.toDataURL('image/png');
	const signatureImg = document.getElementById('printSignature');

	if (!signatureImg) return;

	// Detect if signature is blank (canvas all transparent)
	const blank = document.createElement('canvas');
	blank.width = signaturePad.width;
	blank.height = signaturePad.height;

	if (signatureDataUrl === blank.toDataURL()) {
		signatureImg.src = '';
		signatureImg.classList.add('d-none');
	} else {
		signatureImg.src = signatureDataUrl;
		signatureImg.classList.remove('d-none');
	}
}

function clearSignature() {
	if (!signatureCtx || !signaturePad) return;
	signatureCtx.clearRect(0, 0, signaturePad.width, signaturePad.height);
	syncSignatureToPrint();
}

function downloadSignature() {
	if (!signaturePad) return;
	const dataUrl = signaturePad.toDataURL('image/png');
	const link = document.createElement('a');
	link.href = dataUrl;
	link.download = `firma_mmse_${Date.now()}.png`;
	document.body.appendChild(link);
	link.click();
	document.body.removeChild(link);
}

function getCanvasCoordinates(event) {
	const rect = signaturePad.getBoundingClientRect();
	if (event.touches && event.touches[0]) {
		return {
			x: event.touches[0].clientX - rect.left,
			y: event.touches[0].clientY - rect.top
		};
	}
	return {
		x: event.offsetX ?? event.clientX - rect.left,
		y: event.offsetY ?? event.clientY - rect.top
	};
}

function handlePrint() {
	const results = getCurrentResults();
	if (results.totalAnswered < MMSE_CONFIG.totalItems) {
		showToast({
			title: 'Evaluación incompleta',
			message: 'Hay ítems pendientes. El informe incluirá la advertencia correspondiente.',
			variant: 'warning'
		});
	}
	window.print();
}

function handleReset() {
	const confirmation = window.confirm('¿Desea reiniciar el cuestionario MMSE? Se perderán las puntuaciones y datos cargados.');
	if (!confirmation) return;

	const form = document.getElementById('mmseForm');
	if (form) form.reset();

	Object.keys(PATIENT_PRINT_MAP).forEach(fieldId => {
		const input = document.getElementById(fieldId);
		if (!input) return;
		if (input.tagName === 'SELECT') {
			input.selectedIndex = 0;
		} else if (input.type === 'date') {
			input.value = '';
		} else {
			input.value = '';
		}
		syncPatientField(fieldId);
	});

	const drawingUpload = document.getElementById('drawingUpload');
	if (drawingUpload) drawingUpload.value = '';
	const preview = document.getElementById('drawingPreview');
	const placeholder = document.getElementById('drawingPlaceholder');
	if (preview && placeholder) {
		drawingDataUrl = '';
		preview.src = '';
		preview.classList.add('d-none');
		placeholder.classList.remove('d-none');
	}

	clearSignature();
	initialisePatientSection();
	updateAll();

	showToast({
		title: 'Cuestionario reiniciado',
		message: 'Puede iniciar una nueva administración del MMSE.',
		variant: 'info'
	});
}

function exportToWord() {
	const results = getCurrentResults();
	const severity = results.totalAnswered < MMSE_CONFIG.totalItems ? {
		label: 'Evaluación incompleta',
		summary: 'Hay ítems sin puntuar. Completar antes de emitir diagnóstico definitivo.'
	} : resolveSeverity(results.totalScore);

	const name = document.getElementById('patientName')?.value || 'Paciente';
	const date = document.getElementById('patientDate')?.value || '';
	const professional = document.getElementById('patientProfessional')?.value || '';
	const notes = document.getElementById('patientNotes')?.value || '';

	let html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>MMSE</title></head><body>`;
	html += `<h2 style="text-align:center;">Mini Mental State Examination (MMSE)</h2>`;
	html += `<p><strong>Nombre:</strong> ${name}</p>`;
	html += `<p><strong>Fecha:</strong> ${date ? formatDate(date) : '________________'}</p>`;
	html += `<p><strong>Profesional:</strong> ${professional || '________________'}</p>`;
	html += `<p><strong>Puntaje total:</strong> ${results.totalScore}/30</p>`;
	html += `<p><strong>Clasificación:</strong> ${severity.label}</p>`;
	html += `<p><strong>Resumen:</strong> ${severity.summary}</p>`;
	html += `<h3>Detalle por dominios</h3><ul>`;
	Object.values(results.domainResults).forEach(domain => {
		html += `<li>${domain.label}: ${domain.score}/${domain.max} puntos</li>`;
	});
	html += `</ul>`;
	if (notes) {
		html += `<p><strong>Observaciones:</strong> ${notes}</p>`;
	}

	if (drawingDataUrl) {
		html += `<h4>Dibujo copiado</h4><img src="${drawingDataUrl}" style="max-width:480px;">`;
	}

	if (signaturePad) {
		const signatureData = signaturePad.toDataURL('image/png');
		html += `<h4>Firma profesional</h4><img src="${signatureData}" style="max-width:280px;">`;
	}

	html += `</body></html>`;

	const blob = new Blob([' ', html], { type: 'application/msword' });
	const link = document.createElement('a');
	link.href = URL.createObjectURL(blob);
	link.download = `MMSE_${sanitizeFilename(name)}.doc`;
	document.body.appendChild(link);
	link.click();
	document.body.removeChild(link);

	showToast({
		title: 'Documento generado',
		message: 'El reporte MMSE se descargó en formato Word.',
		variant: 'success'
	});
}

function exportToPdf() {
	const results = getCurrentResults();
	const severity = results.totalAnswered < MMSE_CONFIG.totalItems ? {
		label: 'Evaluación incompleta',
		summary: 'Hay ítems sin puntuar. Completar antes de emitir diagnóstico definitivo.'
	} : resolveSeverity(results.totalScore);

	const container = document.createElement('div');
	container.innerHTML = `
		<h2 style="text-align:center;">Mini Mental State Examination (MMSE)</h2>
		<p><strong>Nombre:</strong> ${document.getElementById('patientName')?.value || '________________'}</p>
		<p><strong>Fecha:</strong> ${formatDate(document.getElementById('patientDate')?.value || '')}</p>
		<p><strong>Puntaje total:</strong> ${results.totalScore}/30</p>
		<p><strong>Clasificación:</strong> ${severity.label}</p>
		<p><strong>Resumen:</strong> ${severity.summary}</p>
	`;

	const domainList = document.createElement('ul');
	Object.values(results.domainResults).forEach(domain => {
		const li = document.createElement('li');
		li.textContent = `${domain.label}: ${domain.score}/${domain.max} puntos`;
		domainList.appendChild(li);
	});
	container.appendChild(domainList);

	const notes = document.getElementById('patientNotes')?.value;
	if (notes) {
		const notesEl = document.createElement('p');
		notesEl.innerHTML = `<strong>Observaciones:</strong> ${notes}`;
		container.appendChild(notesEl);
	}

	if (drawingDataUrl) {
		const title = document.createElement('p');
		title.innerHTML = '<strong>Dibujo copiado:</strong>';
		const img = document.createElement('img');
		img.src = drawingDataUrl;
		img.style.maxWidth = '100%';
		container.appendChild(title);
		container.appendChild(img);
	}

	if (signaturePad) {
		const sigTitle = document.createElement('p');
		sigTitle.innerHTML = '<strong>Firma profesional:</strong>';
		const sigImg = new Image();
		sigImg.src = signaturePad.toDataURL('image/png');
		sigImg.style.maxWidth = '240px';
		container.appendChild(sigTitle);
		container.appendChild(sigImg);
	}

	html2pdf()
		.set({
			margin: 12,
			filename: `MMSE_${Date.now()}.pdf`,
			image: { type: 'jpeg', quality: 0.96 },
			html2canvas: { scale: 2 },
			jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
		})
		.from(container)
		.save()
		.then(() => {
			showToast({
				title: 'PDF generado',
				message: 'El reporte MMSE se exportó correctamente.',
				variant: 'success'
			});
		});
}

function sanitizeFilename(name) {
	return name.replace(/[^a-z0-9_-]/gi, '_');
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

/* ============================================================
   HCPE Voice Controls and Age Calculation Functions
   Funciones para controles de voz y cálculo de edad
   ============================================================ */

let recognition = null;
let isListening = false;

// Inicializar voces disponibles para síntesis de voz
function inicializarVoces() {
	const vozSelect = document.getElementById('vozSelect');
	if (!vozSelect || !window.speechSynthesis) return;

	const voces = speechSynthesis.getVoices();
	vozSelect.innerHTML = '<option value="">Seleccionar voz...</option>';

	voces.forEach((voz, index) => {
		if (voz.lang.startsWith('es')) {
			const option = document.createElement('option');
			option.value = index;
			option.textContent = `${voz.name} (${voz.lang})`;
			vozSelect.appendChild(option);
		}
	});

	if (voces.length === 0) {
		setTimeout(inicializarVoces, 100);
	}
}

// Calcular edad basada en fecha de nacimiento
function calcularEdad(fechaNacimiento) {
	if (!fechaNacimiento) return;

	const fechaNac = new Date(fechaNacimiento);
	const hoy = new Date();
	
	let edad = hoy.getFullYear() - fechaNac.getFullYear();
	const mes = hoy.getMonth() - fechaNac.getMonth();
	
	if (mes < 0 || (mes === 0 && hoy.getDate() < fechaNac.getDate())) {
		edad--;
	}
	
	const edadInput = document.getElementById('edad');
	if (edadInput) {
		edadInput.value = edad;
	}
}

// Iniciar dictado para un elemento específico
function iniciarDictado(elementId) {
	const elemento = document.getElementById(elementId);
	if (!elemento) return;

	if (!recognition) {
		recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
		recognition.lang = 'es-ES';
		recognition.continuous = false;
		recognition.interimResults = false;

		recognition.onstart = () => {
			isListening = true;
			showToast({
				title: 'Dictado activado',
				message: 'Hable claramente. El dictado se detendrá automáticamente.',
				variant: 'info'
			});
		};

		recognition.onresult = (event) => {
			const transcript = event.results[0][0].transcript;
			elemento.value += (elemento.value ? ' ' : '') + transcript;
		};

		recognition.onend = () => {
			isListening = false;
			showToast({
				title: 'Dictado finalizado',
				message: 'El texto se agregó al campo.',
				variant: 'success'
			});
		};

		recognition.onerror = (event) => {
			isListening = false;
			showToast({
				title: 'Error en dictado',
				message: 'No se pudo procesar el audio. Verifique permisos de micrófono.',
				variant: 'danger'
			});
		};
	}

	if (isListening) {
		recognition.stop();
	} else {
		recognition.start();
	}
}

// Leer texto en voz alta
function leer(elementId) {
	const elemento = document.getElementById(elementId);
	const vozSelect = document.getElementById('vozSelect');
	
	if (!elemento || !elemento.value.trim()) {
		showToast({
			title: 'Sin texto',
			message: 'No hay texto para leer en este campo.',
			variant: 'warning'
		});
		return;
	}

	if (!window.speechSynthesis) {
		showToast({
			title: 'No soportado',
			message: 'La síntesis de voz no está disponible en este navegador.',
			variant: 'warning'
		});
		return;
	}

	const utterance = new SpeechSynthesisUtterance(elemento.value);
	
	if (vozSelect && vozSelect.value) {
		const voces = speechSynthesis.getVoices();
		const vozIndex = parseInt(vozSelect.value);
		if (voces[vozIndex]) {
			utterance.voice = voces[vozIndex];
		}
	} else {
		// Buscar voz en español por defecto
		const voces = speechSynthesis.getVoices();
		const vozEspanol = voces.find(voz => voz.lang.startsWith('es'));
		if (vozEspanol) {
			utterance.voice = vozEspanol;
		}
	}

	utterance.rate = 0.9;
	utterance.pitch = 1;
	utterance.volume = 0.8;

	speechSynthesis.speak(utterance);
}

// Inicializar voces cuando estén disponibles
if (window.speechSynthesis) {
	window.speechSynthesis.onvoiceschanged = inicializarVoces;
	setTimeout(inicializarVoces, 100);
}
