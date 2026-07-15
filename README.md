# EquilibrIA

**Asistente Clínico Educativo para la Evaluación del Riesgo de Caídas en Adultos Mayores**

> Herramienta de apoyo durante la consulta médica, inspirada en el programa STEADI del CDC.
> Versión 1.0 · Prototipo educativo · No diagnóstica.

---

## Objetivo

EquilibrIA es una herramienta web educativa destinada a médicos clínicos para utilizar durante la consulta con pacientes adultos mayores. Ayuda a identificar factores de riesgo de caídas mediante preguntas sencillas, muestra un resultado visual fácil de interpretar y facilita la conversación médico-paciente.

**No pretende realizar diagnósticos ni reemplazar el juicio clínico.**

---

## Usuarios

- Médicos de atención primaria
- Clínicos y geriatras
- Médicos de familia
- Cualquier profesional de salud que atienda adultos mayores

---

## Cómo ejecutar la aplicación

La aplicación es completamente local. No requiere instalación ni conexión a internet (la tipografía Inter se carga desde Google Fonts si hay conexión; si no, degrada a `system-ui` sin afectar la funcionalidad).

1. Descargá o cloná la carpeta `EquilibrIA/`
2. Abrí el archivo `index.html` con cualquier navegador moderno (Chrome, Firefox, Edge, Safari)
3. No se necesita servidor web

**Archivos requeridos:**
```
EquilibrIA/
├── index.html
├── styles.css
├── script.js
└── README.md
```

---

## Funcionamiento

### Estructura del formulario

El formulario tiene tres partes diferenciadas:

#### Criterio de inclusión (0 puntos)
- **Edad ≥ 65 años**: Define si la herramienta es apropiada para el paciente. Si se responde "No", aparece una advertencia. La evaluación puede continuarse.

#### Sección A — Cuestionario Stay Independent (tamizaje validado)
12 preguntas del cuestionario *Stay Independent* del CDC STEADI Program (2017), traducidas al español. Cada respuesta positiva suma 1 o 2 puntos. **Puntaje máximo: 14 puntos.**

#### Sección B — Factores Clínicos Adicionales
6 factores que **no forman parte del puntaje STEADI**. Se evalúan por separado y pueden modificar la categoría educativa del prototipo.

Cada pregunta acepta tres respuestas: **Sí / No / No disponible**

### Resultado

Al presionar **Evaluar riesgo**, aparece un panel con cuatro bloques:
1. **Nivel de riesgo**: semáforo, puntaje, resultado del tamizaje STEADI y texto educativo
2. **Factores que aumentan el riesgo**: lista de los factores presentes en el paciente
3. **Factores modificables**: acciones concretas sobre los factores que pueden corregirse
4. **Recomendaciones**: consejos basados en evidencia redactados en lenguaje sencillo

---

## Lógica utilizada

### Cuestionario Stay Independent (Capa A)

| # | Pregunta | Puntos si "Sí" |
|---|----------|---------------|
| 1 | Me caí al menos una vez en el último año. | **2** |
| 2 | Uso o me indicaron que use bastón o andador. | **2** |
| 3 | A veces me siento inestable cuando camino. | 1 |
| 4 | Me apoyo en los muebles cuando camino en casa. | 1 |
| 5 | Me preocupa la posibilidad de caerme. | 1 |
| 6 | Necesito apoyarme con las manos para levantarme de una silla. | 1 |
| 7 | Tengo dificultad para subir un escalón. | 1 |
| 8 | Con frecuencia tengo que apresurarme para llegar al baño. | 1 |
| 9 | Perdí algo de sensibilidad en los pies. | 1 |
| 10 | Tomo medicamentos que me causan mareos o cansancio. | 1 |
| 11 | Tomo medicamentos para dormir o para el estado de ánimo. | 1 |
| 12 | Con frecuencia me siento triste, desanimado/a o deprimido/a. | 1 |

**Puntaje máximo: 14 puntos**
**Umbral de tamizaje positivo: ≥ 4 puntos** (fuente: CDC STEADI, 2017)

> La Pregunta 1 es individualmente suficiente para un tamizaje positivo, incluso si el puntaje total es menor de 4.

### Factores Clínicos Adicionales (Capa B)

No forman parte del puntaje STEADI. Los marcados como "criterio elevador" pueden cambiar la categoría educativa:

| Factor | ¿Criterio elevador? | ¿Modificable? |
|--------|---------------------|---------------|
| Dos o más caídas en el último año | Sí | No |
| Polifarmacia (≥ 5 medicamentos) | Sí | Sí |
| Hipotensión ortostática | Sí | Sí |
| Deterioro cognitivo | Sí | No |
| Alteración visual | No | Sí |
| Riesgos ambientales en el hogar | No | Sí |

### Algoritmo de categorías educativas

Las cuatro categorías son **una estratificación educativa propia de este prototipo**. No son equivalentes a una probabilidad validada de caída.

**Paso 1 — Resultado del tamizaje STEADI:**

| Condición | Resultado |
|-----------|-----------|
| Puntaje < 4 y P1 = No | Negativo |
| Puntaje < 4 y P1 = Sí | Positivo leve |
| Puntaje 4–8 | Positivo moderado |
| Puntaje 9–14 | Positivo alto |

**Paso 2 — Contar criterios elevadores presentes** (0 a 4)

**Paso 3 — Categoría educativa:**

| Resultado STEADI | Criterios elevadores | Categoría |
|-----------------|---------------------|-----------|
| Negativo | 0 | 🟢 Bajo |
| Negativo | ≥ 1 | 🟡 Moderado |
| Positivo leve | Cualquiera | 🟡 Moderado |
| Positivo moderado | 0–1 | 🟠 Alto |
| Positivo moderado | ≥ 2 | 🔴 Muy Alto |
| Positivo alto | Cualquiera | 🔴 Muy Alto |

> **Fundamento del ajuste "negativo + ≥1 elevador → Moderado":** Un tamizaje negativo no descarta riesgo clínico. La presencia de polifarmacia, hipotensión ortostática, deterioro cognitivo o antecedente de 2+ caídas justifica comunicar al menos un riesgo moderado para evitar falsa sensación de seguridad.

### Tratamiento de respuestas "No disponible"

- Suma **0 puntos** (no penaliza al paciente)
- Si hay 1–3 respuestas N/A: nota discreta en el resultado sobre posible subestimación
- Si hay 4 o más respuestas N/A: nota prominente indicando evaluación incompleta

---

## Interpretación de resultados

| Categoría | Significado educativo |
|-----------|----------------------|
| 🟢 Bajo | Sin factores de riesgo importantes identificados |
| 🟡 Moderado | Algunos factores presentes; medidas preventivas recomendadas |
| 🟠 Alto | Tamizaje STEADI positivo; varios factores presentes |
| 🔴 Muy Alto | Tamizaje positivo con múltiples criterios de alto impacto |

---

## Privacidad

- ✅ Sin almacenamiento de datos
- ✅ Sin envío de información a servidores
- ✅ Sin cookies ni rastreo
- ✅ Ejecución 100% local en el navegador
- ✅ Sin campos de nombre ni identificación del paciente

---

## Limitaciones

1. **No es un diagnóstico.** EquilibrIA es una herramienta educativa de apoyo, no un instrumento diagnóstico validado.
2. **No reemplaza la valoración clínica integral.** La evaluación completa del riesgo de caídas requiere anamnesis, examen físico, pruebas funcionales (Timed Up and Go, prueba de equilibrio de Tinetti, etc.) y valoración del entorno.
3. **Traducción no validada.** Las preguntas del Stay Independent fueron traducidas al español para este prototipo. La traducción no ha sido validada psicométricamente de forma independiente.
4. **Categorías educativas no validadas.** Las cuatro categorías (Bajo/Moderado/Alto/Muy Alto) son propias de este prototipo y no han sido sometidas a validación estadística o psicométrica independiente.
5. **Sesgos de respuesta.** Las respuestas dependen de la autopercepción del paciente y la interpretación del médico. Un resultado bajo no excluye el riesgo individual.
6. **Población objetivo.** Diseñada para adultos de 65 años o más. Los resultados pueden no ser representativos en poblaciones más jóvenes.

---

## Referencia clínica

> Centers for Disease Control and Prevention. *STEADI — Stopping Elderly Accidents, Deaths & Injuries.* Atlanta, GA: National Center for Injury Prevention and Control, CDC; 2017. Disponible en: [https://www.cdc.gov/steadi](https://www.cdc.gov/steadi)

Esta herramienta está inspirada en el programa STEADI y en su cuestionario *Stay Independent*. **No reproduce exactamente el algoritmo diagnóstico completo de STEADI.** Para la implementación clínica completa del programa, consultar los materiales oficiales en cdc.gov/steadi.

---

## Casos de prueba

### Caso 1 — Mujer de 68 años activa (esperado: 🟢 Bajo)
Todas las respuestas "No". Sección B: todas "No".
- Puntaje STEADI esperado: **0 / 14**
- Criterios elevadores: **0**
- Categoría esperada: **Bajo**

### Caso 2 — Hombre de 74 años con polifarmacia (esperado: 🟡 Moderado)
P4 = Sí (1pt), P5 = Sí (1pt), P11 = Sí (1pt). Polifarmacia (B2) = Sí.
- Puntaje STEADI esperado: **3 / 14**
- Tamizaje STEADI: negativo (score < 4, P1 = No)
- Criterios elevadores: **1** (polifarmacia)
- Categoría esperada: **Moderado** (negativo + ≥1 elevador)

### Caso 3 — Mujer de 80 años con dos caídas recientes (esperado: 🟠 Alto)
P1 = Sí (2pt), P2 = Sí (2pt), P3 = Sí (1pt), P5 = Sí (1pt), P6 = Sí (1pt), P8 = Sí (1pt). B1 (2+ caídas) = Sí.
- Puntaje STEADI esperado: **8 / 14**
- Tamizaje STEADI: positivo moderado
- Criterios elevadores: **1** (2+ caídas)
- Categoría esperada: **Alto** (positivo moderado + 1 elevador)

### Caso 4 — Hombre de 82 años, múltiples comorbilidades (esperado: 🔴 Muy Alto)
P1–P12: todas Sí. B1, B2, B3, B4, B5, B6: todas Sí.
- Puntaje STEADI esperado: **14 / 14**
- Tamizaje STEADI: positivo alto
- Criterios elevadores: **4**
- Categoría esperada: **Muy Alto**

### Caso 5 — Formulario incompleto
Dejar 3 preguntas sin responder → errores inline en cada pregunta, scroll al primero, sin resultado generado.

### Caso 6 — Inconsistencia lógica
P1 = "No" + B1 = "Sí" → advertencia de inconsistencia debajo de B1 (no bloquea la evaluación).

### Caso 7 — Botón limpiar
Completar formulario → evaluar → limpiar → verificar que el formulario vuelve al estado inicial y los resultados desaparecen.

### Caso 8 — Visualización en celular
Probar en viewport de 375px: opciones táctiles, resultado sin scroll horizontal, botones apilados.

---

## Créditos

Desarrollado como prototipo educativo para uso en consultorios médicos.
Inspirado en el programa STEADI del Centers for Disease Control and Prevention (CDC), Estados Unidos.
