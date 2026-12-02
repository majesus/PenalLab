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

## Dudas metodológicas que requieren decisión del autor (no modificadas)

| # | Cuestión | Situación actual | Opciones |
|---|---|---|---|
| D1 | p teórico en stocks completos (`uk_nac_situacion`, módulo Sexo × categoría). Con datos poblacionales, no muestrales, el p carece de un modelo de muestreo claro. | Se muestra «p teórico» con advertencia. | Mantenerlo, o suprimirlo como ya se hace con las infracciones y dejar solo χ² y V descriptivos. |
| D2 | Cociente stock extranjero / residentes: numerador `FOR` (extranjeros) y denominador `FOR_STLS` (extranjeros + apátridas). | Documentado en la etiqueta. | Mantener (el sesgo es pequeño y conservador) o restar los apátridas si Eurostat los publica por separado para cada país. |
| D3 | Fecha de referencia: residentes a 1 de enero del año t+1 emparejados con el stock penitenciario de Eurostat del año t, cuya fecha de corte varía según el país. | Documentado. | Mantener o justificar la elección con la metadata nacional de Eurostat. |
| D4 | `pct_extranjeros` usa como denominador el total, que incluye ciudadanía desconocida (en 82 país-año nacionales + extranjeros ≠ total). | Convención estándar. | Mantener o añadir una variante con denominador nacionales + extranjeros conocidos. |
| D5 | V de Cramér sin corrección de sesgo (Bergsma, 2013). | Irrelevante con N grande; con tablas pequeñas sobrestima. | Mantener o añadir V corregida. |
| D6 | Transcripciones manuales (Interior 2020, 2022–2024, Francia tablas 19–20, Fiscalía, Censo, nota del INE) e identificadores de tabla del INE (49050, 25998). | Se validaron sumas e identidades, pero no el cotejo con el PDF. | Cotejo manual de cada transcripción con su original antes de publicar. |
