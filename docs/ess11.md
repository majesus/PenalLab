# European Social Survey, ronda 11 (España) en PenalLab

> Documento histórico del subconjunto español. No describe la inferencia actual de PenalLab. Para la ronda 11 con diseño, véase [ESS Europa](ess11_europa.md).

> **Documento histórico.** Desde el 4 de diciembre de 2026 la aplicación usa el conjunto de 30 países `ess11_europa` (edición 4.2, con pesos y diseño muestral); véase [ess11_europa.md](ess11_europa.md). Lo que sigue describe el subconjunto docente de España que sustituyó, conservado en `data/raw/ess/`.

Conjunto `ess11_es` y módulo **06 · Inferencia (encuesta)**. Incorporado el 2 de diciembre de 2026 desde el repositorio `majesus/mediaESS`.

## Qué es y qué no es

1.844 personas de 15 años o más residentes en España, ESS ronda 11 (2023), con 37 variables recodificadas para docencia (8 categóricas y 29 numéricas en PenalLab; el identificador de fila no se incorpora). **Una fila es una persona encuestada**, a diferencia del resto de conjuntos de PenalLab, que son celdas agregadas o poblaciones administrativas completas. Por eso es el único conjunto en el que se ofrecen p-valores: existe un diseño muestral que da sentido a la inferencia.

Es un **subconjunto docente**, no el archivo oficial. No contiene los pesos de análisis (`dweight`, `pspwght`, `anweight`) ni las variables de diseño (estrato y conglomerado). La recodificación de cada variable y la correspondencia con los nombres originales del ESS no se han contrastado con el archivo oficial (así lo declara `data/raw/ess/ess11_es_diccionario.csv` y el repositorio de origen).

## Inferencia: supuestos y alcance

Los p-valores y los intervalos suponen **muestreo aleatorio simple** y observaciones independientes. El diseño real del ESS es probabilístico y por etapas, por lo que, con conglomerados, los errores estándar verdaderos son mayores que los calculados aquí (efecto de diseño > 1) y los p son optimistas. Además, sin ponderar, los resultados describen la muestra y **no estiman parámetros de la población española**. Para estimación poblacional hay que partir del archivo oficial del portal del ESS, usar `anweight` y declarar estratos y conglomerados (por ejemplo, con el paquete `survey` de R).

Otras salvaguardas incorporadas: se muestran siempre el tamaño del efecto y su intervalo; los valores perdidos se excluyen por pares de variables y se informa el n válido; se avisa de las frecuencias esperadas pequeñas (regla de Cochran) y del riesgo de falsos positivos al encadenar contrastes. Las escalas Likert y 0–10 se tratan como de intervalo, convención habitual pero discutible.

## Contrastes (el módulo elige según el tipo de las dos variables)

| X × Y | Contraste | Resultados |
|---|---|---|
| Categórica (2 grupos) × numérica | t de Welch | t, gl de Satterthwaite, p bilateral, diferencia con IC 95 %, g de Hedges con IC aproximado (Hedges y Olkin, 1985) |
| Categórica (≥ 3 grupos) × numérica | ANOVA de un factor | F, gl, p, η², ω² (Hays), F de Welch (`oneway.test`), comparaciones por pares con Bonferroni y varianza conjunta (`pairwise.t.test`) |
| Categórica × categórica | χ² de Pearson sin corrección | χ², gl, p, V de Cramér, V corregida (Bergsma, 2013), esperadas < 5 y < 1 |
| Numérica × numérica | r de Pearson | r, IC 95 % de Fisher, t, gl, p, R², pendiente |

Si X es numérica e Y categórica, se intercambian los papeles (el resultado es siempre la variable numérica) y se avisa.

## Verificación

`python tests/ess_crosscheck.py` ejecuta el motor de PenalLab sobre 18 análisis reales del ESS (t de Welch, ANOVA con Welch y pares, χ² y correlación de Pearson) y los compara con SciPy 1.18 y statsmodels 0.15 con tolerancia relativa 10⁻⁸; las 18 comparaciones coinciden. SciPy no implementa la corrección de Bergsma (su `correction` es la de Yates), por lo que V corregida se contrasta con una reimplementación independiente de la fórmula original. `node tests/stats.test.js` añade valores de referencia de SciPy sobre datos pequeños, y `tests/validate_data.py` comprueba el CSV frente a su diccionario (n válidos y perdidos de las 37 variables, rangos, niveles y coherencia de `edad_t` con `edad`).

## Dudas pendientes

| # | Cuestión |
|---|---|
| E1 | **Subconjunto cotejado con el archivo oficial (3 de diciembre de 2026).** Las distribuciones de las 37 variables de España coinciden exactamente con ESS11 Multilevel Data, edición 1.2 (datos individuales en edición 3.0), incluidas las agrupaciones de `ingresos` y los valores perdidos. Hallazgos: nombres de origen sin sufijo «a» en el diccionario y ausencia de pesos. Identidad registro a registro confirmada (1.844 parejas únicas, `id` = posición por `idno`) e índices `v_*` reproducidos (media bruta 1–6, hedonismo en apertura al cambio; una fila difiere por el criterio de ítems mínimos). Detalle en `docs/ess11_cotejo_archivo_oficial.md`. |
| E2 | **`likrisk` (resuelta en cuanto a la escala).** El diccionario declara el rango 0–6 y el 32,5 % de las respuestas válidas (599 de 1.843) es 0. El ESS11 Data Protocol, edición 1.5 (octubre de 2023, módulo «Gender in contemporary Europe», ítem E2) define la variable como «I like to take risks, to what extent», de 0 («Not at all») a 6 («Completely»), con 7, 8 y 9 como perdidos: el rango coincide y el cero es una respuesta legítima. No equivale a `ipadvnt` (correlación 0,57 con `i_adv` en estos datos). Queda por cotejar la distribución con el archivo integrado oficial; el protocolo describe el depósito nacional, no el archivo final. |
| E3 | **Diseño.** Sin pesos ni estratos, ningún resultado debe presentarse como estimación poblacional. |
| E4 | **Licencia y redistribución** (detalle en `docs/ess11_procedencia_licencia.md`). **Decisión del autor, no tomada por la auditoría:** elegir la licencia del repositorio y decidir si se aloja o no la copia de los datos. Los datos del ESS se distribuyen bajo CC BY-NC-SA 4.0 y el ESS ERIC recomienda no alojarlos en sitios externos y enlazar al portal. Los archivos `data/raw/ess/*`, `data/processed/ess11_es.csv` y su inclusión en `catalog.json` y `catalog.js` están sujetos a esa licencia (uso no comercial, atribución y misma licencia). PenalLab no declara licencia propia: conviene decidir una y separar los datos del ESS. |

## Cita

European Social Survey European Research Infrastructure (ESS ERIC) (2025). *ESS round 11 - 2023. Social inequalities in health, Gender in contemporary Europe*. Sikt - Norwegian Agency for Shared Services in Education and Research. https://doi.org/10.21338/ess11-2023. Datos adaptados: «Adapted from ESS Round 11». El ESS ERIC y Sikt no son responsables del análisis ni de la interpretación que se haga aquí.
