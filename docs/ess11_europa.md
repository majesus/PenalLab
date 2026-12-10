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

- **Marco y dominio.** El marco conserva todas las filas de los países seleccionados; los demás filtros definen el dominio dentro del marco. Las personas fuera del dominio o sin respuesta válida aportan cero a la varianza linealizada, no se usan en la estimación puntual y no se borran del diseño. Estratos identificados por país y su identificador; PSU anidadas en cada estrato.
- **Peso.** Se usa `anweight` (= `pspwght × pweight`) sin recalibrar después de filtrar. Al agrupar países, corresponde a la media de la población representada con respuesta válida, con el componente de tamaño poblacional. No significa «un voto por país», ni representa todos los países de Europa. El contraste conjunto no ajusta por país. Véase la [guía de pesos y diseño del ESS](https://www.europeansocialsurvey.org/sites/default/files/2023-06/ESS_weighting_data_1_1.pdf).
- **Descriptivo.** Media ponderada de la puntuación numérica; n de respuestas válidas sin ponderar. Error de Taylor de último conglomerado, con reemplazo; IC 95 % t de Student y grados de libertad del diseño de los países seleccionados (PSU menos estratos, o del país correspondiente para cada media nacional). El gráfico no prueba diferencias entre países. No se muestra incertidumbre si el diseño original contiene estratos con una sola PSU, el dominio no tiene al menos un grado de libertad de soporte, o la varianza no es positiva. En esos casos se conserva la media ponderada si existe. Grados de soporte = PSU con observaciones válidas menos estratos con esas PSU.
- **Inferencia.** F de Rao–Scott de segundo orden para dos variables categóricas, como [`survey::svychisq(statistic="F")`](https://r-survey.r-forge.r-project.org/pkgdown/docs/reference/svychisq.html). Se muestran porcentajes por fila ponderados y n de pares completos sin ponderar. Para publicar p se exige una tabla de hasta 64 celdas, al menos 30 pares, cinco observaciones y dos PSU por celda, grados de diseño y soporte al menos (filas − 1) × (columnas − 1), y ajuste calculable. Son guardas operativas, no una garantía de cobertura. El resultado incluye una sensibilidad con los gl de soporte; se señala si cambia la lectura al 5 %. Los p no se ajustan por la exploración de múltiples tablas.
- **No disponibles.** Binomial exacto, t de Welch, ANOVA y correlación con muestreo aleatorio simple se retiraron de la interfaz ESS. No se sustituyen por resultados de diseño sin validarlos.

### Exportaciones

`seleccion.csv` contiene las filas seleccionadas y no basta para reconstruir la incertidumbre. Desde «Reproducir con R survey», descargue `diseno_ess.csv` con los países completos, los pesos y claves de diseño, la marca de dominio (1/0) y solo las variables del cálculo, sin identificadores individuales. El código generado usa `survey`; no se presenta una receta Python no equivalente. Véase [Estimación en subpoblaciones, Thomas Lumley](https://r-survey.r-forge.r-project.org/survey/doc/domain.pdf).

## Cautelas

- **Vacíos elevados.** Reino Unido, alrededor de un 8,5 % en todos los ítems de valores; Ucrania, un 47 % en `lrscale`; Grecia (47 %) e Israel (49 %), en ingresos. Consulte `pct_vacios_por_pais.csv` antes de comparar países.
- **Equivalencia de escalas.** Comparar medias entre países supone que la escala tiene el mismo significado en todos; es un supuesto, no una verificación.
- **Desviaciones documentadas en el archivo oficial** (`emprelp`, `wkhtotp`: error de filtro; anonimización de `livecnta`, `fbrncntc`, `mbrncntc`, `height`, `weighta`, `agea`, etc.). Ninguna de estas variables forma parte del conjunto, pero conviene leer las notas del archivo antes de ampliarlo.

## Verificación

- `tests/validate_data.py`: recuentos de válidos y vacíos por variable frente al diccionario, rangos, niveles, 30 países, 1.844 filas de España, `anweight` > 0 y reproducción exacta del CSV por el formato columnar.
- `node tests/ess_survey_fixture.js /tmp/ess-survey-reference` genera pruebas sobre el mismo archivo que usa el navegador, además de guardas sintéticas. `Rscript tests/ess_survey_reference.R /tmp/ess-survey-reference` contrasta con `svymean`, `confint`, `svychisq` y `svytable` (R 4.6.0, survey 4.5 en la verificación). Incluye Alemania sexo × fumar: F(1;475) = 3,16469, p = 0,075886.
- La validación abarca el diseño codificado en los archivos y los escenarios registrados. No certifica la equivalencia de escalas, la cobertura de todas las selecciones posibles ni una nueva edición de datos.

## Licencia y cita

Datos CC BY-NC-SA 4.0; documentación del ESS CC BY-SA 4.0. El ESS ERIC recomienda no alojar los datos en sitios externos; el alojamiento de esta copia es decisión de la persona responsable del repositorio. Véase `data/AVISO_LICENCIAS_DATOS.md`.

- **Datos:** European Social Survey European Research Infrastructure (ESS ERIC). (2026). ESS11 integrated file, edition 4.2 [Data set]. Sikt - Norwegian Agency for Shared Services in Education and Research. https://doi.org/10.21338/ess11e04_2
- **Documentación:** European Social Survey European Research Infrastructure (ESS ERIC). (2024). ESS11 Data Documentation. Sikt - Norwegian Agency for Shared Services in Education and Research. https://doi.org/10.21338/ess11-2023
