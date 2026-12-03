# Asistente de análisis (módulo 07)

Guía de cuatro pasos para contrastes con **tercera variable** sobre conteos administrativos. Primer caso implementado: **extranjeros frente a nacionales en prisión, en relación con la población residente**, sobre la tabla «Europa · panel país-año».

## Datos y construcción de la tabla 2 × 2 × K

Cada país-año con datos de ambas ciudadanías es un estrato con la tabla:

| | En prisión | No en prisión |
|---|---|---|
| Extranjeros (`extranjeros`; denominador `residentes_extranjeros_o_apatridas`) | a | b = residentes − presos |
| Nacionales (`nacionales`; denominador `residentes_nacionales`) | c | d = residentes − presos |

Se excluyen (y se informa de su número) los país-año sin población residente de alguna ciudadanía y los que tienen más presos que residentes.

## Estadísticos

- **Tasa relativa** (riesgo relativo) de Mantel-Haenszel, con IC de Greenland y Robins (1985): cociente de la proporción de residentes extranjeros presos y la de nacionales. Es la cifra principal.
- **Razón de odds** de Mantel-Haenszel con IC de Robins, Breslow y Greenland (1986). Con sucesos raros coincide prácticamente con la tasa relativa.
- **χ² de Cochran-Mantel-Haenszel** (1 gl, con corrección de continuidad), contraste de que la razón común vale 1.
- **Breslow-Day con corrección de Tarone**: homogeneidad de la razón de odds entre estratos. Es la prueba de **interacción** (moderación por el estrato).
- **Moderador** (país o año): se calcula la tasa relativa combinada de cada nivel y la **Q de heterogeneidad** entre niveles (ponderación por inversa de la varianza del logaritmo; I² = (Q − gl)/Q).
- Sin moderador y con un solo estrato, χ² simple, tasa relativa y razón de odds en la tabla 2 × 2.

## Verificación

`python tests/strat_crosscheck.py` compara el motor JS con `statsmodels` (`StratifiedTable`) en 43 conjuntos (30 aleatorios, 10 con sucesos raros y 3 reales de `eu_panel` de 2019, 2022 y 2024): razón de odds agrupada y su IC, razón de riesgos agrupada, CMH con y sin corrección, Breslow-Day con y sin Tarone. Máxima diferencia relativa: 2,2 × 10⁻¹¹. `statsmodels` no ofrece IC de la razón de riesgos agrupada: se contrasta con una implementación independiente de la misma fórmula (Greenland y Robins), no con otra biblioteca.

El código R que genera la aplicación (`mantelhaen.test`, `DescTools::BreslowDayTest`, `metafor::rma.mh`) **no se ha ejecutado** en este entorno.

## Supuestos y cautelas (decisión del autor: contrastes etiquetados)

1. **Población, no muestra.** Los conteos cubren a toda la población reclusa y residente. El valor p mide la compatibilidad con un modelo de azar, no un error de muestreo; se rotula «etiquetado» y el tamaño del efecto va primero.
2. **Universos distintos.** La población presa extranjera incluye a no residentes, que no están en el denominador; la tasa relativa puede estar sobreestimada. Los residentes extranjeros incluyen apátridas (FOR_STLS de Eurostat).
3. **No independencia temporal.** Los estratos de años consecutivos de un mismo país comparten personas: con varios años el p y los IC combinados son optimistas. Se recomienda un solo año para el contraste combinado.
4. **Análisis ecológico.** Describe poblaciones agregadas, no personas; las definiciones de ciudadanía y las fechas de referencia difieren entre países (`docs/eurostat_metadatos.md`).
5. **Ceros.** Los estratos sin presos de alguna ciudadanía no permiten estimar la tasa relativa individual y se omiten del gráfico (se informa); el estimador combinado sí los incorpora.

## Pendiente (siguientes fases)

Pruebas con tercera variable para el ESS (ANOVA de dos factores, ANCOVA, correlación parcial y CMH sobre variables categóricas) y para el panel país-año (correlación y regresión con moderador); más preguntas en el paso 1 (por sexo, por situación procesal).


## Rediseño de diciembre de 2026 (asistente como puerta de entrada)

- El asistente es la primera pestaña y ofrece 18 análisis propuestos (Mantel-Haenszel, rankings, correlaciones, evolución, χ², t, ANOVA y correlación con la ESS). Cada propuesta fija tabla, periodo y filtros y puede modificarse después.
- Cada resultado muestra un titular con su contexto (puesto entre jurisdicciones, mediana, cambio entre extremos, tamaño del efecto con descriptor de Cohen) en lugar de un gráfico vacío; si no hay dato, explica por qué y ofrece la acción que lo resuelve.
- Los gráficos incorporan en el propio SVG la cabecera y una ficha técnica (fuente, cobertura, método, lectura y cautela) para que las capturas y las exportaciones SVG/PNG sean autosuficientes.
- El código equivalente está plegado y se ofrece en R y en Python (pandas, SciPy, statsmodels); el de Python no se ha ejecutado en este entorno salvo la verificación de Mantel-Haenszel con statsmodels.
- Nueva comparación con control: condenados por sospechoso, extranjeros frente a nacionales (Eurostat `crim_just_ctz`), con cautelas propias (no es una cohorte).
- El estilo visual sigue el de mediaESS (crema, tinta, rojo, Bebas Neue e Inter).
