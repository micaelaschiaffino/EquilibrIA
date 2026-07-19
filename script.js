/* ============================================================
   EquilibrIA — Motor de Evaluación Clínica
   Versión 1.0
   Inspirado en el programa STEADI del CDC (2017)
   ============================================================
   ESTRUCTURA:
     1. RISK_CONFIG    — Configuración centralizada (editar aquí)
     2. Estado         — Variables de estado de la app
     3. Utilidades     — Funciones auxiliares DOM
     4. Renderizado    — Generación del formulario
     5. Validación     — Comprobación de respuestas
     6. Cálculo        — Motor de evaluación de riesgo
     7. Resultados     — Renderizado del panel de 4 bloques
     8. Eventos        — Manejadores de interacción
     9. Inicialización — Punto de entrada
   ============================================================ */


/* ============================================================
   1. RISK_CONFIG — CONFIGURACIÓN CENTRALIZADA
   Para ajustar el algoritmo, editar únicamente este objeto.
   ============================================================ */
const RISK_CONFIG = {

  /* ----------------------------------------------------------
     CAPA A: Cuestionario Stay Independent (STEADI/CDC)
     Fuente: CDC STEADI Program (2017). cdc.gov/steadi
     12 preguntas. Puntaje máximo: 14 puntos.
     Umbral de tamizaje positivo: 4 o más puntos.
     La pregunta 1 (caída en el último año) es individualmente
     suficiente para un tamizaje positivo, incluso con score < 4.
     ---------------------------------------------------------- */
  steadi: {
    threshold: 4, // umbral de tamizaje positivo (STEADI validado)
    questions: [
      {
        id:           'p1',
        text:         'Me caí al menos una vez en el último año.',
        originalText: 'I have fallen in the past year.',
        points:       2,
        modifiable:   false, // antecedente de caída — no modificable
        isKeyFallQ:   true,  // tamizaje positivo por sí solo si = Sí
        riskLabel:    'Antecedente de caída en el último año',
        action:       null,
        priority:     1      // orden en bloque ②: menor = primero
      },
      {
        id:           'p2',
        text:         'Uso o me indicaron que use bastón o andador para desplazarme con seguridad.',
        originalText: 'I use or have been advised to use a cane or walker to get around safely.',
        points:       2,
        modifiable:   true,
        isKeyFallQ:   false,
        riskLabel:    'Uso de bastón o andador',
        action:       'Verificar que el dispositivo de apoyo sea el correcto y aprender a usarlo adecuadamente con supervisión.',
        priority:     2
      },
      {
        id:           'p3',
        text:         'A veces me siento inestable cuando camino.',
        originalText: 'Sometimes I feel unsteady when I am walking.',
        points:       1,
        modifiable:   true,
        isKeyFallQ:   false,
        riskLabel:    'Inestabilidad al caminar',
        action:       'Entrenar el equilibrio y la marcha con supervisión profesional (fisioterapia, kinesioterapia).',
        priority:     3
      },
      {
        id:           'p4',
        text:         'Me apoyo en los muebles cuando camino en mi casa.',
        originalText: 'I steady myself by holding onto furniture when walking at home.',
        points:       1,
        modifiable:   true,
        isKeyFallQ:   false,
        riskLabel:    'Apoyo en muebles al caminar en casa',
        action:       'Evaluar la instalación de pasamanos y dispositivos de apoyo seguros en las zonas de mayor tránsito del hogar.',
        priority:     4
      },
      {
        id:           'p5',
        text:         'Me preocupa la posibilidad de caerme.',
        originalText: 'I am worried about falling.',
        points:       1,
        modifiable:   true,
        isKeyFallQ:   false,
        riskLabel:    'Preocupación o miedo a caerse',
        action:       'Participar en programas de ejercicio supervisados para ganar confianza, fuerza y seguridad al moverse.',
        priority:     5
      },
      {
        id:           'p6',
        text:         'Necesito apoyarme con las manos para levantarme de una silla.',
        originalText: 'I need to push with my hands to stand up from a chair.',
        points:       1,
        modifiable:   true,
        isKeyFallQ:   false,
        riskLabel:    'Dificultad para levantarse de una silla',
        action:       'Realizar ejercicios de fortalecimiento de miembros inferiores adaptados a la edad.',
        priority:     6
      },
      {
        id:           'p7',
        text:         'Tengo dificultad para subir un escalón o el cordón de la vereda.',
        originalText: 'I have some trouble stepping up onto a curb.',
        points:       1,
        modifiable:   true,
        isKeyFallQ:   false,
        riskLabel:    'Dificultad para subir escalones',
        action:       'Evaluar adaptaciones en el hogar y practicar técnicas de ascenso y descenso seguro con apoyo.',
        priority:     7
      },
      {
        id:           'p8',
        text:         'Con frecuencia tengo que apresurarme para llegar al baño a tiempo.',
        originalText: 'I often have to rush to the toilet.',
        points:       1,
        modifiable:   true,
        isKeyFallQ:   false,
        riskLabel:    'Urgencia urinaria',
        action:       'Consultar al médico sobre la urgencia urinaria y adaptar el hogar para facilitar el acceso nocturno al baño.',
        priority:     8
      },
      {
        id:           'p9',
        text:         'Perdí algo de sensibilidad en los pies.',
        originalText: 'I have lost some feeling in my feet.',
        points:       1,
        modifiable:   true,
        isKeyFallQ:   false,
        riskLabel:    'Pérdida de sensibilidad en los pies',
        action:       'Usar calzado cerrado, firme y adecuado; consultar al médico para evaluar la causa y el tratamiento.',
        priority:     9
      },
      {
        id:           'p10',
        text:         'Tomo medicamentos que a veces me causan mareos o me hacen sentir más cansado/a de lo habitual.',
        originalText: 'I take medicine that sometimes makes me feel light-headed or more tired than usual.',
        points:       1,
        modifiable:   true,
        isKeyFallQ:   false,
        riskLabel:    'Medicación que causa mareos o fatiga',
        action:       'Revisar la medicación con el médico para evaluar posibles ajustes de dosis o alternativas.',
        priority:     10
      },
      {
        id:           'p11',
        text:         'Tomo medicamentos para dormir o para mejorar mi estado de ánimo.',
        originalText: 'I take medicine to help me sleep or improve my mood.',
        points:       1,
        modifiable:   true,
        isKeyFallQ:   false,
        riskLabel:    'Uso de medicamentos para el sueño o el estado de ánimo',
        action:       'Consultar con el médico la posibilidad de reducir, reemplazar o ajustar estos medicamentos.',
        priority:     11
      },
      {
        id:           'p12',
        text:         'Con frecuencia me siento triste, desanimado/a o deprimido/a.',
        originalText: 'I often feel sad or depressed.',
        points:       1,
        modifiable:   true,
        isKeyFallQ:   false,
        riskLabel:    'Tristeza o depresión frecuente',
        action:       'Buscar apoyo profesional; el bienestar emocional influye directamente en la seguridad y el equilibrio.',
        priority:     12
      }
    ]
  },

  /* ----------------------------------------------------------
     CAPA B: Factores Clínicos Adicionales
     No forman parte del puntaje STEADI Stay Independent.
     Se evalúan por separado. Los marcados isElevator: true
     pueden elevar la categoría educativa del prototipo.
     ---------------------------------------------------------- */
  additional: {
    factors: [
      {
        id:          'b1',
        text:        'Ha tenido dos o más caídas en el último año.',
        isElevator:  true,   // criterio elevador de categoría
        modifiable:  false,  // antecedente — no modificable
        riskLabel:   'Dos o más caídas en el último año',
        action:      null,
        priority:    1
      },
      {
        id:          'b2',
        text:        'Toma cinco o más medicamentos de forma habitual (polifarmacia).',
        isElevator:  true,
        modifiable:  true,
        riskLabel:   'Polifarmacia (5 o más medicamentos)',
        action:      'Revisar toda la medicación con el médico para evaluar posibles ajustes, interacciones o deprescripción.',
        priority:    2
      },
      {
        id:          'b3',
        text:        'Tiene hipotensión ortostática conocida (mareos al levantarse de la cama o de una silla).',
        isElevator:  true,
        modifiable:  true,
        riskLabel:   'Hipotensión ortostática',
        action:      'Levantarse lentamente (sentarse antes de ponerse de pie), hidratarse adecuadamente y revisar la medicación con el médico.',
        priority:    3
      },
      {
        id:          'b4',
        text:        'Tiene deterioro cognitivo diagnosticado.',
        isElevator:  true,
        modifiable:  false,
        riskLabel:   'Deterioro cognitivo',
        action:      null,
        priority:    4
      },
      {
        id:          'b5',
        text:        'Presenta alteración de la visión que no está corregida o que dificulta su vida cotidiana.',
        isElevator:  false,  // factor modificable, no eleva categoría
        modifiable:  true,
        riskLabel:   'Alteración visual',
        action:      'Realizarse un control oftalmológico y corregir los problemas de visión detectados.',
        priority:    5
      },
      {
        id:          'b6',
        text:        'Su vivienda presenta riesgos de caída (alfombras sueltas, mala iluminación, escaleras sin pasamanos, baño sin barras).',
        isElevator:  false,
        modifiable:  true,
        riskLabel:   'Riesgos ambientales en el hogar',
        action:      'Adaptar el hogar: mejorar la iluminación, retirar alfombras, instalar pasamanos y barras de apoyo en el baño.',
        priority:    6
      }
    ]
  },

  /* ----------------------------------------------------------
     CATEGORÍAS EDUCATIVAS DEL PROTOTIPO
     Estratificación propia — no equivalente a probabilidad
     validada de caída. Ver algoritmo en determineCategory().
     ---------------------------------------------------------- */
  categories: {
    low: {
      key:     'low',
      label:   'Bajo',
      cssKey:  'level-low',
      icon:    '🟢',
      semSeg:  'seg-low',
      text:    'En este momento no se identificaron factores de riesgo importantes. Mantener hábitos saludables y consultar al médico ante cualquier cambio es la mejor estrategia.',
      caveat:  'Un resultado en esta categoría no excluye el riesgo individual. Es importante continuar con la valoración clínica integral.'
    },
    moderate: {
      key:     'moderate',
      label:   'Moderado',
      cssKey:  'level-moderate',
      icon:    '🟡',
      semSeg:  'seg-moderate',
      text:    'Se identificaron algunos factores que vale la pena tener en cuenta. Con medidas preventivas sencillas, el riesgo puede reducirse notablemente.',
      caveat:  null
    },
    high: {
      key:     'high',
      label:   'Alto',
      cssKey:  'level-high',
      icon:    '🟠',
      semSeg:  'seg-high',
      text:    'Se identificaron varios factores que aumentan la posibilidad de sufrir una caída. La buena noticia es que muchos de ellos pueden corregirse o mejorarse con medidas preventivas y un seguimiento adecuado.',
      caveat:  null
    },
    veryHigh: {
      key:     'veryHigh',
      label:   'Muy Alto',
      cssKey:  'level-vhigh',
      icon:    '🔴',
      semSeg:  'seg-vhigh',
      text:    'Se identificaron múltiples factores que merecen atención prioritaria. Cada factor que mejoremos es un paso concreto hacia mayor seguridad y autonomía. Hablemos de las medidas más importantes.',
      caveat:  null
    }
  },

  /* ----------------------------------------------------------
     RECOMENDACIONES BASADAS EN EVIDENCIA
     Siempre se muestran en el bloque ④, redactadas en
     lenguaje sencillo para leer junto al paciente.
     Sin indicaciones farmacológicas.
     ---------------------------------------------------------- */
  recommendations: [
    'Mantener actividad física adaptada a las posibilidades de cada persona.',
    'Entrenar la fuerza muscular y el equilibrio con ejercicios supervisados.',
    'Revisar toda la medicación con el médico, especialmente la que puede causar mareos o somnolencia.',
    'Controlar la visión periódicamente y corregir los problemas detectados.',
    'Usar calzado cerrado, firme y con suela antideslizante.',
    'Eliminar obstáculos del hogar: alfombras sueltas, cables y objetos en el suelo.',
    'Mejorar la iluminación en pasillos, escaleras y el baño.',
    'Instalar pasamanos en escaleras y barras de apoyo en el baño.',
    'Levantarse despacio desde la cama o una silla para evitar mareos.',
    'Consultar al médico ante cualquier nueva caída o cambio en la estabilidad.'
  ]
};


/* ============================================================
   2. ESTADO DE LA APLICACIÓN
   ============================================================ */
const appState = {
  resultsVisible: false // true cuando hay resultados calculados
};


/* ============================================================
   3. UTILIDADES DOM
   ============================================================ */

/** Crea un elemento HTML con atributos y contenido opcionales */
function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'className') node.className = v;
    else if (k === 'innerHTML') node.innerHTML = v;
    else if (k === 'textContent') node.textContent = v;
    else node.setAttribute(k, v);
  }
  for (const child of children) {
    if (child == null) continue;
    node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
  }
  return node;
}

/** Retorna el valor de un radio group o null si ninguno está seleccionado */
function getRadioValue(name) {
  const checked = document.querySelector(`input[name="${name}"]:checked`);
  return checked ? checked.value : null;
}

/** Muestra u oculta un error en una card de pregunta */
function setFieldError(questionId, message) {
  const card  = document.getElementById(`card-${questionId}`);
  const error = document.getElementById(`error-${questionId}`);
  if (!card || !error) return;
  if (message) {
    card.classList.add('has-error');
    error.textContent = message;
  } else {
    card.classList.remove('has-error');
    error.textContent = '';
  }
}

/** Limpia el error de un campo específico */
function clearFieldError(questionId) {
  setFieldError(questionId, '');
}

/** SVG de advertencia inline (triángulo) */
function warningSvg() {
  return `<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" width="16" height="16" style="flex-shrink:0;margin-top:2px"><path fill-rule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z" clip-rule="evenodd"/></svg>`;
}

/** SVG de check para recomendaciones */
function checkSvg() {
  return `<svg viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M2 6l3 3 5-5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}


/* ============================================================
   4. RENDERIZADO DEL FORMULARIO
   ============================================================ */

/**
 * Genera el HTML de una tarjeta de pregunta con sus radio pills.
 * @param {string}  id        - ID único de la pregunta (ej: 'p1', 'b2')
 * @param {number}  number    - Número o letra a mostrar en el badge
 * @param {string}  text      - Texto de la pregunta
 * @param {string|null} pointsBadge - Texto del badge de puntos (null si no aplica)
 * @param {string}  section   - 'a' | 'b' | 'age'
 * @returns {HTMLElement}
 */
function buildQuestionCard(id, number, text, pointsBadge, section) {
  const card = el('div', {
    className: 'question-card',
    id: `card-${id}`,
    role: 'listitem'
  });

  // Badge del número
  const numBadge = el('div', { className: 'question-number', 'aria-hidden': 'true' });
  numBadge.textContent = number;
  card.appendChild(numBadge);

  // Cuerpo
  const body = el('div', { className: 'question-body' });

  // Texto de la pregunta con badge de puntos opcional
  const textP = el('p', { className: 'question-text' });
  textP.textContent = text;
  if (pointsBadge) {
    const pts = el('span', { className: `question-points ${pointsBadge}` });
    pts.textContent = pointsBadge === 'points-b' ? 'Factor adicional' : `+${pointsBadge === 'points-2' ? '2' : '1'} pt${pointsBadge === 'points-2' ? 's' : ''}`;
    textP.appendChild(pts);
  }
  body.appendChild(textP);

  // Grupo de radio pills
  const group = el('div', {
    className: 'radio-group',
    role: 'group',
    'aria-labelledby': `label-${id}`
  });

  // Label oculto para accesibilidad
  const hiddenLabel = el('span', { id: `label-${id}`, className: 'hidden' });
  hiddenLabel.textContent = text;
  body.appendChild(hiddenLabel);

  const options = [
    { value: 'yes', label: 'Sí' },
    { value: 'no',  label: 'No' },
    { value: 'na',  label: 'No disponible' }
  ];

  options.forEach(opt => {
    const pill = el('label', {
      className: 'radio-pill',
      'data-value': opt.value
    });
    const input = el('input', {
      type: 'radio',
      name: id,
      value: opt.value,
      id: `${id}-${opt.value}`,
      'aria-describedby': `error-${id}`
    });
    const span = el('span');
    span.textContent = opt.label;
    pill.appendChild(input);
    pill.appendChild(span);
    group.appendChild(pill);

    // Al seleccionar, limpiar el error de este campo
    input.addEventListener('change', () => {
      clearFieldError(id);
      // Verificar inconsistencia P1 / B1 en tiempo real
      if (id === 'p1' || id === 'b1') checkInconsistencyLive();
      // Verificar advertencia de edad
      if (id === 'age') handleAgeWarning();
    });
  });

  body.appendChild(group);

  // Área de error
  const errorP = el('p', {
    className: 'field-error',
    id: `error-${id}`,
    role: 'alert',
    'aria-live': 'polite'
  });
  body.appendChild(errorP);

  card.appendChild(body);
  return card;
}

/** Renderiza las 12 preguntas STEADI en su contenedor */
function renderSteadiQuestions() {
  const container = document.getElementById('steadi-questions-container');
  if (!container) return;

  RISK_CONFIG.steadi.questions.forEach((q, index) => {
    const pointsBadge = q.points === 2 ? 'points-2' : 'points-1';
    const card = buildQuestionCard(
      q.id,
      index + 1,        // número visible: 1-12
      q.text,
      pointsBadge,
      'a'
    );

    // Agregar texto original en inglés como nota discreta
    const originalNote = el('p', { className: 'original-note' });
    originalNote.innerHTML = `Versión original (CDC): <em>"${q.originalText}"</em>`;
    card.querySelector('.question-body').appendChild(originalNote);

    container.appendChild(card);
  });
}

/** Renderiza los 6 factores adicionales (Sección B) en su contenedor */
function renderAdditionalFactors() {
  const container = document.getElementById('additional-factors-container');
  if (!container) return;

  RISK_CONFIG.additional.factors.forEach((f, index) => {
    const card = buildQuestionCard(
      f.id,
      `B${index + 1}`,  // número visible: B1-B6
      f.text,
      'points-b',
      'b'
    );

    // Si es B1 (2+ caídas), agregar contenedor para nota de inconsistencia
    if (f.id === 'b1') {
      const incoNote = el('div', {
        className: 'inconsistency-note hidden',
        id: 'inconsistency-note',
        role: 'alert'
      });
      incoNote.innerHTML = `${warningSvg()} <span>Posible inconsistencia: se indicó que el paciente tuvo dos o más caídas pero la primera pregunta de la Sección A registra que no hubo caídas en el último año. Por favor revisar las respuestas.</span>`;
      card.querySelector('.question-body').appendChild(incoNote);
    }

    container.appendChild(card);
  });
}

/** Controla la advertencia de edad en tiempo real */
function handleAgeWarning() {
  const val = getRadioValue('age');
  const warning = document.getElementById('age-warning');
  if (!warning) return;
  if (val === 'no') {
    warning.classList.remove('hidden');
  } else {
    warning.classList.add('hidden');
  }
}

/** Verifica y muestra u oculta la nota de inconsistencia P1/B1 */
function checkInconsistencyLive() {
  const p1 = getRadioValue('p1');
  const b1 = getRadioValue('b1');
  const note = document.getElementById('inconsistency-note');
  if (!note) return;
  // Inconsistencia: "dos o más caídas" = Sí, pero "caída en el último año" = No
  if (b1 === 'yes' && p1 === 'no') {
    note.classList.remove('hidden');
  } else {
    note.classList.add('hidden');
  }
}


/* ============================================================
   5. VALIDACIÓN
   ============================================================ */

/**
 * Valida que todas las preguntas tengan respuesta.
 * @returns {{ valid: boolean, firstErrorId: string|null }}
 */
function validateForm() {
  let valid = true;
  let firstErrorId = null;

  // Criterio de edad
  if (!getRadioValue('age')) {
    setFieldError('age', 'Por favor seleccioná una respuesta para esta pregunta.');
    if (!firstErrorId) firstErrorId = 'card-age';
    valid = false;
  }

  // Preguntas STEADI
  for (const q of RISK_CONFIG.steadi.questions) {
    if (!getRadioValue(q.id)) {
      setFieldError(q.id, 'Por favor seleccioná una respuesta para esta pregunta.');
      if (!firstErrorId) firstErrorId = `card-${q.id}`;
      valid = false;
    }
  }

  // Factores adicionales
  for (const f of RISK_CONFIG.additional.factors) {
    if (!getRadioValue(f.id)) {
      setFieldError(f.id, 'Por favor seleccioná una respuesta para esta pregunta.');
      if (!firstErrorId) firstErrorId = `card-${f.id}`;
      valid = false;
    }
  }

  return { valid, firstErrorId };
}


/* ============================================================
   6. CÁLCULO DE RIESGO
   ============================================================ */

/**
 * Calcula el puntaje STEADI y detecta variables clave.
 * @returns {{ score: number, p1Yes: boolean, naCount: number }}
 */
function calcSteadiScore() {
  let score   = 0;
  let p1Yes   = false;
  let naCount = 0;

  for (const q of RISK_CONFIG.steadi.questions) {
    const val = getRadioValue(q.id);
    if (val === 'yes') {
      score += q.points;
      if (q.isKeyFallQ) p1Yes = true;
    } else if (val === 'na') {
      naCount++;
    }
  }

  return { score, p1Yes, naCount };
}

/**
 * Cuenta cuántos criterios elevadores de Capa B están presentes (= Sí).
 * @returns {{ elevatorCount: number, presentFactors: string[] }}
 */
function calcElevators() {
  let elevatorCount = 0;
  const presentElevatorIds = [];

  for (const f of RISK_CONFIG.additional.factors) {
    if (f.isElevator && getRadioValue(f.id) === 'yes') {
      elevatorCount++;
      presentElevatorIds.push(f.id);
    }
  }

  return { elevatorCount, presentElevatorIds };
}

/**
 * Determina la categoría educativa del prototipo.
 *
 * ALGORITMO (tres pasos — ver plan de implementación v3):
 *
 * Paso 1 — Resultado STEADI:
 *   - positiveHigh    : score ≥ 9
 *   - positiveModerate: score 4–8
 *   - positiveMild    : score < 4 Y p1 = Sí  (caída en el último año)
 *   - negative        : score < 4 Y p1 = No
 *
 * Paso 2 — Criterios elevadores (Capa B, isElevator: true):
 *   Cuenta cuántos están presentes.
 *
 * Paso 3 — Categoría educativa:
 *   - negative   + 0 elevadores → Bajo
 *   - negative   + ≥1 elevador  → Moderado  (evita falsa tranquilidad)
 *   - positiveMild               → Moderado
 *   - positiveModerate + 0–1     → Alto
 *   - positiveModerate + ≥2      → Muy Alto
 *   - positiveHigh               → Muy Alto
 *
 * @param {number}  score         - Puntaje STEADI
 * @param {boolean} p1Yes         - Pregunta 1 = Sí
 * @param {number}  elevatorCount - Nro. de criterios elevadores presentes
 * @returns {string} clave de categoría: 'low' | 'moderate' | 'high' | 'veryHigh'
 */
function determineCategory(score, p1Yes, elevatorCount) {
  const THRESHOLD = RISK_CONFIG.steadi.threshold; // 4

  // Paso 1: resultado STEADI
  let steadiResult;
  if      (score >= 9)        steadiResult = 'positiveHigh';
  else if (score >= THRESHOLD) steadiResult = 'positiveModerate';
  else if (p1Yes)             steadiResult = 'positiveMild';
  else                        steadiResult = 'negative';

  // Paso 3: categoría educativa
  switch (steadiResult) {
    case 'negative':
      return elevatorCount === 0 ? 'low' : 'moderate';
    case 'positiveMild':
      return 'moderate';
    case 'positiveModerate':
      return elevatorCount >= 2 ? 'veryHigh' : 'high';
    case 'positiveHigh':
      return 'veryHigh';
    default:
      return 'low';
  }
}

/**
 * Compila la lista de factores de riesgo PRESENTES en el paciente.
 * Combina Capa A (Sí) + Capa B (Sí), ordenados por prioridad.
 * @returns {Array<{id, riskLabel, modifiable, action, source}>}
 */
function getPresentFactors() {
  const factors = [];

  // Capa A
  for (const q of RISK_CONFIG.steadi.questions) {
    if (getRadioValue(q.id) === 'yes') {
      factors.push({
        id:        q.id,
        riskLabel: q.riskLabel,
        modifiable: q.modifiable,
        action:    q.action,
        source:    'A',
        priority:  q.priority
      });
    }
  }

  // Capa B
  for (const f of RISK_CONFIG.additional.factors) {
    if (getRadioValue(f.id) === 'yes') {
      factors.push({
        id:        f.id,
        riskLabel: f.riskLabel,
        modifiable: f.modifiable,
        action:    f.action,
        source:    'B',
        isElevator: f.isElevator,
        priority:  f.priority + 20 // Capa B viene después de Capa A en el orden base
      });
    }
  }

  // Ordenar por prioridad (menor = más importante)
  factors.sort((a, b) => a.priority - b.priority);
  return factors;
}

/**
 * Genera la etiqueta legible del resultado STEADI.
 */
function getSteadiResultLabel(score, p1Yes) {
  const THRESHOLD = RISK_CONFIG.steadi.threshold;
  if (score >= THRESHOLD) {
    return { label: `Positivo — puntaje ≥ ${THRESHOLD}`, positive: true };
  } else if (p1Yes) {
    return { label: 'Positivo — antecedente de caída (puntaje < 4)', positive: true };
  } else {
    return { label: 'Negativo', positive: false };
  }
}

/**
 * Cuenta las respuestas "No disponible" en STEADI.
 * Retorna nivel de alerta: 'none' | 'mild' | 'high'
 */
function getNaAlert(naCount) {
  if (naCount === 0) return 'none';
  if (naCount <= 3)  return 'mild';
  return 'high';
}


/* ============================================================
   7. RENDERIZADO DE RESULTADOS
   ============================================================ */

/** Renderiza el bloque ① — Nivel de riesgo */
function renderBlockRiskLevel(score, p1Yes, categoryKey, naCount) {
  const cat           = RISK_CONFIG.categories[categoryKey];
  const steadiResult  = getSteadiResultLabel(score, p1Yes);
  const container     = document.getElementById('content-risk-level');
  if (!container) return;

  // --- Semáforo ---
  const categoryOrder = ['low', 'moderate', 'high', 'veryHigh'];
  const semaphoreHTML = `
    <div class="semaphore" role="img" aria-label="Indicador de nivel de riesgo: ${cat.label}">
      ${categoryOrder.map(k => {
        const c = RISK_CONFIG.categories[k];
        return `<div class="sem-seg ${c.semSeg}${k === categoryKey ? ' active' : ''}"></div>`;
      }).join('')}
    </div>
  `;

  // --- Badge de riesgo ---
  const badgeHTML = `
    <div class="risk-badge ${cat.cssKey}" aria-label="Nivel: ${cat.label}">
      <span class="badge-icon" aria-hidden="true">${cat.icon}</span>
      <span class="badge-label">${cat.label.toUpperCase()}</span>
    </div>
    ${semaphoreHTML}
  `;

  // --- Chip de resultado STEADI ---
  const chipClass = steadiResult.positive ? 'chip-positive' : 'chip-negative';
  const chipLabel = steadiResult.positive ? 'Tamizaje STEADI positivo' : 'Tamizaje STEADI negativo';

  // --- Notas de respuestas no disponibles ---
  const naAlert = getNaAlert(naCount);
  let naHTML = '';
  if (naAlert === 'mild') {
    naHTML = `<div class="result-note note-warning">${warningSvg()} <span><strong>${naCount} pregunta${naCount > 1 ? 's' : ''} no pudo evaluarse</strong> (respuesta "No disponible"). El puntaje de tamizaje puede subestimar el riesgo real.</span></div>`;
  } else if (naAlert === 'high') {
    naHTML = `<div class="result-note note-error">${warningSvg()} <span><strong>${naCount} preguntas no pudieron evaluarse.</strong> La evaluación es incompleta y el puntaje no es representativo. Se recomienda completar la valoración en una próxima consulta.</span></div>`;
  }

  container.innerHTML = `
    <div class="risk-level-content">
      <div class="risk-badge-col">
        ${badgeHTML}
      </div>
      <div class="risk-info-col">
        <div class="score-row">
          <div>
            <div class="score-display">${score} / 14</div>
            <div class="score-label">
              <strong>Puntaje de tamizaje</strong>
              Stay Independent (STEADI)
            </div>
          </div>
        </div>
        <p class="score-caveat">Este puntaje no representa un porcentaje ni una probabilidad exacta de sufrir una caída.</p>
        <div class="steadi-result-chip ${chipClass}" aria-label="${chipLabel}">
          <span class="chip-dot" aria-hidden="true"></span>
          Tamizaje STEADI: <strong style="margin-left:4px">${steadiResult.label}</strong>
        </div>
        <p class="category-text">${cat.text}</p>
        ${cat.caveat ? `<p class="category-caveat">${cat.caveat}</p>` : ''}
        ${naHTML}
      </div>
    </div>
  `;
}

/** Renderiza el bloque ② — Factores que aumentan el riesgo */
function renderBlockFactors(presentFactors) {
  const container = document.getElementById('content-factors');
  if (!container) return;

  if (presentFactors.length === 0) {
    container.innerHTML = `<p class="empty-state">No se identificaron factores de riesgo en la evaluación.</p>`;
    return;
  }

  // Separar Capa A y Capa B para etiquetas de sección
  const layerA = presentFactors.filter(f => f.source === 'A');
  const layerB = presentFactors.filter(f => f.source === 'B');

  let html = '<div class="factor-list">';

  if (layerA.length > 0) {
    html += `<div class="factor-section-label">Cuestionario STEADI (Sección A)</div>`;
    layerA.forEach(f => {
      html += `
        <div class="factor-item fi-risk">
          <span class="fi-dot" aria-hidden="true"></span>
          <span>${f.riskLabel}</span>
        </div>`;
    });
  }

  if (layerB.length > 0) {
    html += `<div class="factor-section-label">Factores adicionales (Sección B)</div>`;
    layerB.forEach(f => {
      html += `
        <div class="factor-item fi-risk">
          <span class="fi-dot" aria-hidden="true"></span>
          <span>${f.riskLabel}${f.isElevator ? ' <em style="font-size:.75rem;color:#92400e;font-style:normal;font-weight:600">(criterio elevador)</em>' : ''}</span>
        </div>`;
    });
  }

  html += '</div>';
  container.innerHTML = html;
}

/** Renderiza el bloque ③ — Factores modificables */
function renderBlockModifiable(presentFactors) {
  const container = document.getElementById('content-modifiable');
  if (!container) return;

  const modifiable = presentFactors.filter(f => f.modifiable && f.action);

  if (modifiable.length === 0) {
    const hasNonModifiable = presentFactors.some(f => !f.modifiable);
    if (hasNonModifiable) {
      container.innerHTML = `<p class="empty-state">Los factores identificados no son directamente modificables. Continuar con la valoración clínica integral.</p>`;
    } else {
      container.innerHTML = `<p class="empty-state">No se identificaron factores modificables. Continuar con la valoración clínica integral.</p>`;
    }
    return;
  }

  let html = '<div class="factor-list">';
  modifiable.forEach(f => {
    html += `
      <div class="factor-item fi-modifiable">
        <span class="fi-dot" aria-hidden="true"></span>
        <div>
          <span class="fi-label">${f.riskLabel}</span>
          <span class="fi-action">${f.action}</span>
        </div>
      </div>`;
  });
  html += '</div>';
  container.innerHTML = html;
}

/** Renderiza el bloque ④ — Recomendaciones basadas en evidencia */
function renderBlockRecommendations() {
  const container = document.getElementById('content-recommendations');
  if (!container) return;

  let html = '<div class="rec-list">';
  RISK_CONFIG.recommendations.forEach(rec => {
    html += `
      <div class="rec-item">
        <div class="rec-check">${checkSvg()}</div>
        <span>${rec}</span>
      </div>`;
  });
  html += '</div>';
  container.innerHTML = html;
}

/** Actualiza el encabezado de impresión con la fecha actual */
function updatePrintHeader(score, categoryLabel) {
  const dateEl = document.getElementById('print-date');
  if (dateEl) {
    const fecha = new Date().toLocaleDateString('es-AR', {
      day: 'numeric', month: 'long', year: 'numeric'
    });
    dateEl.textContent = `Fecha: ${fecha} · Puntaje de tamizaje: ${score} / 14 · Categoría educativa: ${categoryLabel}`;
  }
}

/** Renderiza el panel completo de resultados */
function renderResults() {
  const { score, p1Yes, naCount } = calcSteadiScore();
  const { elevatorCount }         = calcElevators();
  const categoryKey               = determineCategory(score, p1Yes, elevatorCount);
  const presentFactors            = getPresentFactors();

  renderBlockRiskLevel(score, p1Yes, categoryKey, naCount);
  renderBlockFactors(presentFactors);
  renderBlockModifiable(presentFactors);
  renderBlockRecommendations();
  updatePrintHeader(score, RISK_CONFIG.categories[categoryKey].label);

  // Mostrar el panel
  const panel = document.getElementById('results-panel');
  panel.classList.remove('hidden');

  // Scroll suave al panel de resultados
  setTimeout(() => {
    panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    panel.focus();
  }, 100);

  // Habilitar botón de impresión
  const btnPrint = document.getElementById('btn-print');
  btnPrint.disabled = false;
  btnPrint.removeAttribute('aria-disabled');

  const btnDownloadEnable = document.getElementById('btn-download-pdf');
  btnDownloadEnable.disabled = false;
  btnDownloadEnable.removeAttribute('aria-disabled');

  appState.resultsVisible = true;
}


/* ============================================================
   8. ACCIONES PRINCIPALES
   ============================================================ */

/** Ejecuta la evaluación: valida, calcula y muestra resultados */
function handleEvaluate() {
  const { valid, firstErrorId } = validateForm();

  if (!valid) {
    // Scroll al primer campo con error
    if (firstErrorId) {
      const target = document.getElementById(firstErrorId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        // Foco accesible en el primer error
        const firstInput = target.querySelector('input');
        if (firstInput) firstInput.focus();
      }
    }
    return;
  }

  renderResults();
}

/** Limpia el formulario y oculta los resultados */
function handleClear() {
  // Desmarcar todos los radios
  document.querySelectorAll('input[type="radio"]').forEach(r => { r.checked = false; });

  // Limpiar todos los errores
  const allIds = [
    'age',
    ...RISK_CONFIG.steadi.questions.map(q => q.id),
    ...RISK_CONFIG.additional.factors.map(f => f.id)
  ];
  allIds.forEach(id => clearFieldError(id));

  // Ocultar advertencias
  const ageWarning = document.getElementById('age-warning');
  if (ageWarning) ageWarning.classList.add('hidden');
  const incoNote = document.getElementById('inconsistency-note');
  if (incoNote) incoNote.classList.add('hidden');

  // Ocultar panel de resultados
  const panel = document.getElementById('results-panel');
  panel.classList.add('hidden');

  // Deshabilitar botón de impresión
  const btnPrint = document.getElementById('btn-print');
  btnPrint.disabled = true;
  btnPrint.setAttribute('aria-disabled', 'true');

  // Deshabilitar botón de descarga PDF
  const btnDownloadDisable = document.getElementById('btn-download-pdf');
  btnDownloadDisable.disabled = true;
  btnDownloadDisable.setAttribute('aria-disabled', 'true');

  appState.resultsVisible = false;

  // Scroll a la parte superior
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/** Dispara la impresión del resumen educativo */
function handlePrint() {
  if (!appState.resultsVisible) return;
  window.print();
}

/** Genera y descarga el resumen educativo como PDF (sin diálogo de impresión) */
function handleDownloadPdf() {
  if (!appState.resultsVisible) return;

  const btnDownload = document.getElementById('btn-download-pdf');
  const originalLabel = btnDownload.innerHTML;
  btnDownload.disabled = true;
  btnDownload.innerHTML = 'Generando PDF…';

  const element = document.getElementById('results-panel');

  // Guardamos la posición de scroll actual y forzamos ir arriba del todo,
  // porque html2canvas calcula mal la captura si la página está scrolleada
  // (causa típica de PDFs que salen en blanco o con el contenido cortado).
  const scrollPosPrevia = window.scrollY;
  window.scrollTo(0, 0);

  const today = new Date();
  const fecha = today.toISOString().slice(0, 10);
  const filename = `EquilibrIA_resumen_riesgo_caidas_${fecha}.pdf`;

  const opt = {
    margin: [8, 8, 8, 8],
    filename: filename,
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: {
      scale: 2,
      useCORS: true,
      backgroundColor: '#ffffff',
      scrollX: 0,
      scrollY: 0,
      windowWidth: document.documentElement.scrollWidth,
      // Replica el mismo comportamiento que las reglas @media print del CSS,
      // pero solo sobre el clon que usa html2canvas (no toca la página real).
      onclone: (clonedDoc) => {
        const panel = clonedDoc.getElementById('results-panel');
        if (!panel) return;
        const printHeader = clonedDoc.getElementById('print-header');
        const resultsHeader = panel.querySelector('.results-header');
        const printWarning = panel.querySelector('.print-clinical-warning');
        if (printHeader) printHeader.style.display = 'block';
        if (resultsHeader) resultsHeader.style.display = 'none';
        if (printWarning) printWarning.style.display = 'block';
        panel.classList.remove('hidden');
      }
    },
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
    pagebreak: { mode: ['avoid-all', 'css', 'legacy'] }
  };

  html2pdf().set(opt).from(element).save().then(() => {
    window.scrollTo(0, scrollPosPrevia);
    btnDownload.disabled = false;
    btnDownload.innerHTML = originalLabel;
  }).catch((err) => {
    console.error('Error al generar el PDF:', err);
    window.scrollTo(0, scrollPosPrevia);
    btnDownload.disabled = false;
    btnDownload.innerHTML = originalLabel;
    alert('Hubo un problema al generar el PDF. Probá de nuevo o usá la opción "Imprimir resumen educativo".');
  });
}


/* ============================================================
   9. INICIALIZACIÓN
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {

  // Generar las tarjetas de preguntas dinámicamente
  renderSteadiQuestions();
  renderAdditionalFactors();

  // Asignar eventos a los botones
  document.getElementById('btn-evaluate').addEventListener('click', handleEvaluate);
  document.getElementById('btn-clear').addEventListener('click', handleClear);
  document.getElementById('btn-print').addEventListener('click', handlePrint);
  document.getElementById('btn-download-pdf').addEventListener('click', handleDownloadPdf);

  // Tecla Enter en cualquier input de radio también dispara evaluación
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.matches('input[type="radio"]')) {
      handleEvaluate();
    }
  });

});
