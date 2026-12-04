# European Social Survey, ronda 11 (30 países) en PenalLab

Conjunto `ess11_europa`, que sustituye desde el 4 de diciembre de 2026 al subconjunto docente de España (`ess11_es`). Se genera desde el archivo integrado oficial con `scripts/build_ess_europa.py` y se contrasta con `tests/validate_data.py` y `tests/ess_crosscheck.py`.

## Procedencia

- **Fichero:** `ESS11e04_2.zip` (archivo integrado, edición 4.2, producida el 2 de julio de 2026), que contiene el CSV y el codebook en HTML. 50.116 personas de 15 años o más y 691 variables, en 30 países: Austria, Bélgica, Bulgaria, Croacia, Chipre, Estonia, Finlandia, Francia, Alemania, Grecia, Hungría, Irlanda, Islandia, Israel, Italia, Letonia, Lituania, Montenegro, Países Bajos, Noruega, Polonia, Portugal, Reino Unido, Serbia, Eslovaquia, Eslovenia, España, Suecia, Suiza y Ucrania. **La lista exacta está en la columna `pais` del conjunto**; la del archivo oficial prevalece sobre este párrafo.
- **Por qué el integrado y no el multinivel.** La edición multinivel (ESS11MD, 28 países, 9.348 variables, 1,7 GB) se construyó sobre la edición 3 (junio de 2025) y no incluye Estonia ni Ucrania. El integrado 4.2 sí los incluye y recoge las correcciones de datos posteriores (37 casos de `eisced` en Finlandia, 4 de `agea` en Serbia, nuevos estratos de Alemania, `idno` renumerados en HU y PL). El multinivel solo hace falta para las variables contextuales (NUTS, indicadores por año), que se cruzan por `cntry` e `idno`.
- **Recodificación.** El diccionario `data/ess_europa/diccionario_ess11_europa.csv` documenta, variable a variable, la variable ESS de origen, la regla, los códigos que pasan a vacío según el codebook, los válidos, los vacíos y el porcentaje. `data/ess_europa/pct_vacios_por_pais.csv` da el porcentaje de vacíos por variable y país.
- **Archivos:** `data/ess_europa/ess11_europa.csv` (7,6 MiB; fuente de verdad), `data/processed/ess11_europa.js` (formato columnar para la aplicación, generado desde el CSV).

## Decisiones de tratamiento

1. **Valores perdidos variable a variable.** Los códigos 6…, 7…, 8… y 9… (no aplicable, rechazo, no sabe, sin respuesta) tienen anchura distinta según la escala y, en las escalas de 0 a 10, 6, 7, 8 y 9 son respuestas válidas; no se recodifican en bloque. Sin recodificar, la media de `agea` sale 58,97 porque 393 casos valen 999.
2. **Índices `v_*` de Schwartz.** Media bruta de 7 − x sobre los ítems válidos, con **al menos la mitad de los ítems válidos** (3 de 6, 2 de 4, 3 de 6 y 3 de 5). Esta regla y «al menos 2 ítems» son las únicas, de las tres probadas, que reproducen el subconjunto de España (incluida la fila 524).
3. **`laboral`.** Los códigos 5 («enfermedad o discapacidad permanente»), 7 («servicio comunitario o militar») y 9 («otra») se conservan como categorías propias, porque el codebook no los marca como perdidos. En Europa son 1.742 personas (3,5 %). En el subconjunto de España anterior pasaban a vacío 54 casos.
4. **`edad_t`.** Primer tramo 15–29, porque el universo del ESS es de 15 años o más (138 personas de 15 años). En España nadie tiene 15 años, de modo que el tramo reúne los mismos 335 casos que el antiguo «16–29».
5. **Identificadores.** Se conserva `idno` en el CSV para cotejo y enlace con el multinivel; no se incrusta en la aplicación.

## Ponderación y diseño muestral

- **`anweight`** (= `pspwght` × `pweight`) es el peso de análisis, también para comparaciones entre países; el conjunto pondera a cada país por su población de 15 o más años. `dweight` solo corrige el diseño y `pweight` no se usa solo.
- **`psu` y `stratum`** son únicos entre países y no tienen vacíos (24.788 conglomerados, 1.474 estratos). En Alemania la edición 4.2 tiene 25 estratos, frente a 94 en el multinivel.
- **Módulo Descriptivo.** Media ponderada con error típico de linealización de Taylor entre conglomerados dentro de estratos, IC 95 % con t de Student (gl = conglomerados − estratos) y efecto de diseño aproximado. Con varios países se ofrece una clasificación con España señalada y el conjunto ponderado por población. Las filas con valor perdido siguen definiendo conglomerados y estratos (como `survey::svymean(na.rm = TRUE)`); los estratos con un solo conglomerado aportan cero (`survey.lonely.psu = "remove"`). Código equivalente: `svydesign(ids = ~psu, strata = ~stratum, weights = ~anweight, nest = TRUE)` en R y una implementación con pandas en Python.
- **Módulo Inferencia.** Los contrastes (binomial, t de Welch, ANOVA, χ², correlación) siguen siendo de muestreo aleatorio simple, sin ponderar. Con los datos de diseño disponibles son optimistas, y la aplicación lo advierte. La versión con diseño de esos contrastes queda como tarea pendiente.

## Cautelas

- **Vacíos elevados.** Reino Unido, alrededor de un 8,5 % en todos los ítems de valores; Ucrania, un 47 % en `lrscale`; Grecia (47 %) e Israel (49 %), en ingresos. Consulte `pct_vacios_por_pais.csv` antes de comparar países.
- **Equivalencia de escalas.** Comparar medias entre países supone que la escala tiene el mismo significado en todos; es un supuesto, no una verificación.
- **Desviaciones documentadas en el archivo oficial** (`emprelp`, `wkhtotp`: error de filtro; anonimización de `livecnta`, `fbrncntc`, `mbrncntc`, `height`, `weighta`, `agea`, etc.). Ninguna de estas variables forma parte del conjunto, pero conviene leer las notas del archivo antes de ampliarlo.

## Verificación

- `tests/validate_data.py`: recuentos de válidos y vacíos por variable frente al diccionario, rangos, niveles, 30 países, 1.844 filas de España, `anweight` > 0 y reproducción exacta del CSV por el formato columnar.
- `tests/ess_crosscheck.py`: los contrastes de muestreo aleatorio simple (sobre España) frente a SciPy y statsmodels y el estimador de diseño frente a una implementación independiente en pandas, en 42 combinaciones variable × país (error relativo ≤ 1e-9).
- No se ha podido ejecutar el paquete R `survey` en este entorno; el código R equivalente se ofrece sin ejecutar.

## Licencia y cita

Datos CC BY-NC-SA 4.0; documentación del ESS CC BY-SA 4.0. El ESS ERIC recomienda no alojar los datos en sitios externos; el alojamiento de esta copia es decisión de la persona responsable del repositorio. Véase `data/AVISO_LICENCIAS_DATOS.md`.

- **Datos:** European Social Survey European Research Infrastructure (ESS ERIC). (2026). ESS11 integrated file, edition 4.2 [Data set]. Sikt - Norwegian Agency for Shared Services in Education and Research. https://doi.org/10.21338/ess11e04_2
- **Documentación:** European Social Survey European Research Infrastructure (ESS ERIC). (2024). ESS11 Data Documentation. Sikt - Norwegian Agency for Shared Services in Education and Research. https://doi.org/10.21338/ess11-2023
