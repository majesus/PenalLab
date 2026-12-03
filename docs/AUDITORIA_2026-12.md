# Auditoría metodológica de PenalLab 2.0

Fecha: 2 de diciembre de 2026. Alcance: `assets/stats.js`, `assets/app.js`, `scripts/*.py`, `tests/*`, `README.md` y `docs/*`, más la coherencia entre los 37 conjuntos de `data/processed/` y los originales de `data/raw/`.

## Procedimiento

1. Pruebas de referencia antes de modificar nada: `node tests/stats.test.js` y `python tests/validate_data.py` superadas.
2. Reconstrucción completa con `python scripts/build_data.py`: salida idéntica byte a byte a la publicada (reproducibilidad confirmada).
3. Huellas SHA-256 y tamaños de los 30 originales de `docs/inventario_fuentes.csv`: todos coinciden.
4. Verificación independiente del motor estadístico: χ² y p contrastados con las soluciones cerradas para gl = 2 (p = e^(−χ²/2)) y gl = 4 (p = e^(−χ²/2)(1 + χ²/2)); V de Cramér con min(f−1, c−1); cuantiles tipo 7 (los de R por defecto); desviación típica muestral con n−1; regla de Cochran (≤ 20 % de esperadas < 5 y ninguna < 1).
5. Recomputación de sumas e identidades: hombres + mujeres = total, AGE + Cataluña + País Vasco = España (total), suma de nacionalidades = extranjeros de la serie primaria, armonización UE28/UE27 del INE, denominadores de Francia (tabla 20).
6. Contraste de los indicadores derivados de Eurostat con los porcentajes oficiales que publica el propio Eurostat en los JSON originales.
7. Prueba de humo en Chromium: los 37 conjuntos × 5 módulos sin errores de consola, más la importación de un CSV es-ES.

Sin acceso de red a INE, Interior, Eurostat ni Justice.gouv desde el entorno de auditoría: **no se han podido cotejar las transcripciones con los PDF originales ni comprobar en línea los identificadores de tabla y las URL**. Tampoco había R instalado: el código R generado se ha revisado en lectura, no ejecutado.

## Hallazgos confirmados y corregidos

| # | Gravedad | Hallazgo | Evidencia | Corrección |
|---|---|---|---|---|
| C1 | Alta | `eu_panel.pct_preventivos` tomaba el numerador de `crim_pris_tri` y el denominador del total de `crim_pris_ctz`, dos tablas cuyos totales no coinciden. | En 47 de 638 país-año la suma preventivos + con sentencia difiere más de un 2 % del total de ciudadanía (p. ej., BA 2019: 5.867 frente a 4.482). Frente al porcentaje oficial de Eurostat (unidad `PC` de `crim_pris_tri`), el valor publicado se desviaba más de 0,5 p.p. en 42 de 448 casos (BE 2008: 35,95 frente a 40,4 oficial). | Denominador = preventivos + con sentencia de la misma tabla. Ahora coincide con el valor oficial en 446 de 449 casos; las 3 excepciones (ES 2021–2023) son discrepancias internas de Eurostat y se documentan. Tres país-año sin dato de penados pasan a vacío, sin imputación. Se añadió una prueba de regresión en `validate_data.py`. |
| C2 | Media | El código R de Evolución y de Correlación/regresión ejecutaba `summary(lm(...))`, que imprime los p-valores MCO ingenuos que la aplicación y `ampliacion_v2.md` dicen expresamente no ofrecer. | Contradicción entre «sin p ingenuo» (documentación, interfaz) y la salida del código reproducible. | Se informan `coef()` y `R²`, con un comentario que advierte de que p no es interpretable (autocorrelación, falacia ecológica). |
| C3 | Media | En el código R de Evolución, las líneas dentro de `if (...) { }` no se autoimprimen: solo se mostraba el último valor, la variación relativa, y no la pendiente ni la variación absoluta. | Semántica de R: dentro de un bloque solo se imprime automáticamente el valor de la última expresión. | Uso explícito de `print()`. |
| C4 | Media | Al importar un CSV separado por `;`, `1.234` (millares es-ES) se leía como 1,234 y `1.234.567` se trataba como texto, en silencio. | `Number('1.234')` = 1,234. Los CSV del INE y de Excel en español usan `;`, punto de millares y coma decimal. | Nueva función `PenalStats.parseNumber` con la convención es-ES para `;`, con pruebas unitarias y una nota en el README. |
| C5 | Baja | `es_censo_stock` mostraba las variables con su nombre interno y sin unidades; `ratio_stock_residentes_extranjeros` = 286,8 podía leerse como un cociente simple. | Etiqueta generada con `k.replace('_',' ')`. | Etiquetas explícitas con la unidad «/ 100.000 residentes». |
| C6 | Baja | `fr_ecroues`: el % de 2006 se calcula sobre 8.597, una suma que excluye Europa (omitida por la anomalía de cobertura), pero se etiquetaba igual que en 2016 y 2026. | 8.597 = suma de los siete grupos no europeos de la transcripción; 2016 y 2026 incluyen Europa. | Advertencia explícita de no comparabilidad en las notas del conjunto (el dato no cambia). |

## Comprobaciones sin incidencias

Motor χ²/V/p, cuantiles, desviación típica, Pearson/MCO y la regla de Cochran; exclusión de filas y columnas de marginal cero; omisión de p para las infracciones del INE (no independientes); armonización UE28→UE27 (las dos agrupaciones europeas suman Europa sin España en ambos periodos); identidades de suma en todos los conjuntos españoles; denominadores censales frente a Eurostat (idénticos donde coinciden, 2024); total de 87.712 para Inglaterra y Gales; codificación `mes_indice`; distinción entre stock y flujo, personas e infracciones, détenus y écroués, e Inglaterra y Gales frente a Reino Unido.

## Segunda ronda: resolución de las dudas (2 de diciembre de 2026, tarde)

| # | Decisión aplicada | Detalle y evidencia |
|---|---|---|
| D1 | **p suprimido en todos los módulos.** | Los conjuntos son poblaciones administrativas completas: no hay modelo de muestreo que dé sentido al p, y con N ≈ 87.000 (Inglaterra y Gales) cualquier asociación mínima sería «significativa». Se mantienen χ², V y V corregida como medidas descriptivas, con la advertencia de Cochran cuando más del 20 % de esperadas es < 5 o alguna es < 1. El código R exportado ya no imprime p. Prueba de humo: «p teórico» no aparece en pantalla en ningún módulo. |
| D4 | **Variante de ciudadanía conocida y diagnóstico de cobertura.** | `eu_panel` incorpora `pct_extranjeros_conocidos` = extranjeros / (nacionales + extranjeros) y `pct_ciudadania_desconocida` = (total − nacionales − extranjeros) / total. En 43 país-año la ciudadanía no clasificada supera el 1 % (Bosnia y Herzegovina 2023: 34,5 %; Letonia 2012: 31,4 %; Suecia 2018: 28,1 %). Hallazgo adicional: en 9 país-año nacionales + extranjeros > total (EE 2013 y 2020, EL 2008, ES 2017, IT 2009, SK 2022, TR 2013, UKM 2014, UKN 2016), una incoherencia interna de la fuente que se conserva sin corregir. Pruebas de identidad añadidas a `validate_data.py`. |
| D5 | **V corregida de Bergsma (2013) añadida junto a V.** | `PenalStats.chiSquare` devuelve `vCorr`. Verificada de forma independiente (Python, implementación aparte) sobre una tabla 3×3: χ² = 25,7054, V = 0,34658, Ṽ = 0,32124 en ambas implementaciones. Pruebas unitarias: valor analítico en una tabla 2×2, diferencia despreciable con N grande y Ṽ = 0 bajo independencia exacta. Se muestra en los módulos Sexo × categoría y Cruce categórico, y el código R incluye la función `vcorr`. |
| D2 | **Mantenido y documentado.** | El numerador `FOR` (extranjeros) frente al denominador `FOR_STLS` (extranjeros y apátridas) subestima ligeramente el cociente; el sesgo es conservador y de magnitud marginal. Queda indicado en la etiqueta y en las notas del conjunto. |
| D3 | **Resuelta en lo esencial (3 de diciembre de 2026).** | La ficha de metadatos de Eurostat «Crime and criminal justice» (certificada el 29 de abril de 2026) fija el 31 de diciembre como fecha de referencia, con excepciones (DK 1 de septiembre, DE 30 de noviembre y 31 de marzo, SI 31 de enero, SE 1 de octubre, NO 1 de enero, CH 31 de enero siguiente), y define «personas recluidas» sin detenidos administrativos. Confirma además la fórmula del % de preventivos de la corrección C1. Detalle y límites en `docs/eurostat_metadatos.md`; avisos añadidos a las notas de los conjuntos. |
| D6 | **Parcialmente resuelta (3 de diciembre de 2026): 7 de 9 transcripciones cotejadas, sin discrepancias.** | Coinciden con su documento fuente: Anuario del Interior 2022 y 2023 (tabla 4-1-14, 68 filas) y la nota del INE sobre condenados 2025 (5 filas). También coinciden Anuario 2024 (tabla 4-1-14), Francia (tablas 19 y 20 de `series_statistiques_ppsmj.pdf`) y la nota del INE «Censo 2026». Siguen sin cotejar por falta del documento: Anuario 2020 y Memoria de la Fiscalía 2026. Detalle en `docs/cotejo_transcripciones_D6.md`. |

### Verificación de la segunda ronda

`node tests/stats.test.js` y `python tests/validate_data.py` superadas; reconstrucción con `build_data.py` y prueba de humo en Chromium (37 conjuntos × 5 módulos, además de los cruces de `uk_nac_situacion` e `ine_delitos_nacion` y el módulo Sexo × categoría de `es_nacionalidad`) sin errores de consola.

## Tercera ronda: incorporación de ESS ronda 11 (2 de diciembre de 2026, noche)

Se incorpora el conjunto `ess11_es` (1.844 personas) desde `majesus/mediaESS` y un módulo de inferencia, porque en una encuesta sí tiene sentido el p-valor (a diferencia de las poblaciones administrativas de los demás conjuntos). Detalle completo en `docs/ess11.md`.

| # | Hallazgo o decisión | Evidencia |
|---|---|---|
| E0 | Motor de inferencia propio (t de Welch, ANOVA con Welch y pares de Bonferroni, χ² con p, r de Pearson con IC de Fisher). | 18 análisis sobre datos reales del ESS coinciden con SciPy 1.18 y statsmodels 0.15 con tolerancia relativa 10⁻⁸ (`tests/ess_crosscheck.py`); además, valores de referencia de SciPy en `tests/stats.test.js`. |
| E0b | Corrección de un supuesto falso: SciPy no implementa la V de Cramér corregida de Bergsma (su `correction` es Yates). | La V corregida se contrasta con una reimplementación independiente de la fórmula original. |
| E1 | **Resuelta (3 de diciembre de 2026), con una fila de diferencia en `v_pro`:** el subconjunto coincide con el archivo oficial. | Distribuciones exactas de las 37 variables frente a ESS11 Multilevel Data, edición 1.2 (datos individuales en edición 3.0); 1.844 casos. Hallazgos: nombres de origen incorrectos en el diccionario (`impadv` no existe; es `ipadvnta`) y ausencia de pesos oficiales. Identidad registro a registro confirmada (1.844 parejas únicas; `id` = posición por `idno`) e índices `v_*` reproducidos (media bruta 1–6, hedonismo en apertura). Sin comprobar: edición 4.1 y el criterio de ítems mínimos de `v_pro` (una fila). Ver `docs/ess11_cotejo_archivo_oficial.md`. |
| E2 | **Resuelta (3 de diciembre de 2026):** `likrisk` declara 0–6 y 599 de 1.843 respuestas válidas (32,5 %) son 0. | El ESS11 Data Protocol, edición 1.5 (octubre de 2023, sec. F, módulo «Gender in contemporary Europe», ítem E2) define `likrisk` como «I like to take risks, to what extent», de 0 («Not at all») a 6 («Completely»), con 7, 8 y 9 como valores perdidos. El rango del diccionario coincide y el 0 es una categoría sustantiva, no un artefacto. No es la variable `ipadvnt` de los valores de Schwartz: en el propio archivo `likrisk` correlaciona 0,57 con `i_adv`. Pendiente solo cotejar la distribución con el archivo integrado oficial. |
| E3 | Sin pesos ni variables de diseño: los p asumen muestreo aleatorio simple. | Advertencia fija en la interfaz y en la documentación. |
| E4 | Licencia CC BY-NC-SA 4.0 de los datos del ESS; el ESS ERIC recomienda no alojarlos externamente. | PenalLab no tiene licencia propia; decisión del autor. |

## Dudas que permanecen abiertas

D6 (cotejo de las transcripciones restantes: Anuario 2020 y Memoria de la Fiscalía 2026), E1 (solo el criterio de mínimo de ítems de `v_pro`, que afecta a una fila), E2 (solo el cotejo de la distribución de `likrisk` con el archivo integrado; su escala 0–6 queda confirmada por el Data Protocol) y E4 (licencia y redistribución de los datos del ESS).

## Cuarta ronda: interfaz, gráficos y análisis (3 de diciembre de 2026)

| # | Cambio | Verificación |
|---|---|---|
| F1 | El desplegable único de 38 conjuntos se sustituye por dos niveles: **ámbito** (España, Europa, Francia, Inglaterra y Gales) y **tabla**, esta última agrupada por organismo (Instituciones Penitenciarias, INE, Eurostat, Fiscalía, Ministère de la Justice, Ministry of Justice, datos abiertos, microdatos de encuesta). | Prueba de navegador y fuzz de selectores: 4.409 comprobaciones, 0 incidencias, 0 errores de JavaScript. |
| F2 | Se elimina la altura mínima del gráfico y del mensaje vacío; no se dibuja ningún gráfico de barras con una sola categoría (se explica el motivo). | Inspección visual. |
| F3 | El módulo 04 pasa a llamarse **Composición por sexo**: describe la proporción de hombres y mujeres en cada categoría y su asociación (χ², V, V corregida); «Sexo × categoría» describía el procedimiento, no la pregunta. Sin p-valor, por tratarse de poblaciones administrativas. | — |
| F4 | **Prueba binomial exacta** (bilateral por suma de probabilidades no mayores que la observada, como `binom.test` de R) con IC de Clopper–Pearson y Wilson, para variables binarias con p₀ elegible. | SciPy 1.18 (`binomtest`): coincidencia a 10⁻⁸ en 4 casos reales. |
| F5 | **Diferencia de proporciones** en tablas 2×2 con IC de Newcombe (método 10) y z de dos proporciones. | statsmodels 0.15: coincidencia a 10⁻⁷. |
| F6 | **Tukey–Kramer** (rango studentizado por cuadratura de Gauss–Legendre) junto a Bonferroni, con IC simultáneos y modal de pares. | `scipy.stats.studentized_range` a 10⁻⁶ y `pairwise_tukeyhsd` de statsmodels a 10⁻⁵ en 3 ANOVA reales. |
| F7 | Las listas de variables de Inferencia solo incluyen variables que admiten contrastes (categóricas de 2 a 12 categorías, numéricas con al menos 3 valores distintos); el análisis se elige por tipo, y la binomial solo se ofrece con variables binarias. | Fuzz. |
| F8 | Cita del ESS actualizada: ESS ERIC (2026), «ESS round 11 - 2023. Social inequalities in health, Gender in contemporary Europe», Sikt, DOI 10.21338/ess11-2023. | — |

El código R de la diferencia de proporciones no se ha ejecutado (no hay R en el entorno). Las advertencias de muestra sin ponderar se mantienen.

