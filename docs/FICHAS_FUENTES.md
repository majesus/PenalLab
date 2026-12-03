# Fichas de las fuentes y documentos de PenalLab

**Fecha de la ficha:** 3 de diciembre de 2026. **Finalidad:** guía de trabajo para futuras actualizaciones. Cada ficha recoge qué es el documento, de dónde sale, cómo se identifica sin ambigüedad (bytes y SHA-256), qué tablas del catálogo alimenta, hasta dónde se ha verificado, qué riesgos de interpretación conlleva y cómo actualizarlo.

Esta ficha no sustituye a `docs/metodologia.md` (definiciones y fórmulas), `docs/AUDITORIA_2026-12.md` (hallazgos) ni al inventario `docs/inventario_fuentes.csv` (única fuente de bytes y huellas, de la que se copian los valores de aquí).

## Convenciones de verificación

- **Original descargado**: archivo oficial guardado tal cual; su integridad se identifica por SHA-256. No se retocan; para cambiarlos hay que actualizar el inventario.
- **Transcripción**: tabla copiada de un PDF o página web a CSV. Es el punto de mayor riesgo de error humano, por lo que **se coteja siempre celda a celda con el documento** antes de darse por válida.
- **Cotejada** significa que se comparó lo transcrito con el documento fuente y coincide; no significa que el documento fuente sea correcto.
- **Sin cotejar / sin cotejo manual**: no se ha hecho; se indica expresamente.

## Procedimiento general de actualización

1. Obtener el documento nuevo y guardar el original sin modificarlo (para páginas web, guardar HTML o PDF).
2. Registrarlo en `scripts/source_inventory.py` (URL, tipo, nota) y ejecutar `python scripts/source_inventory.py`: regenera bytes y SHA-256. El script exige registrar todo archivo de `data/raw/`.
3. Si es una transcripción: extraer el texto por posición (PyMuPDF; `pdftotext -layout` desalinea filas y corrompe las tildes), transcribir, y **cotejar celda a celda y por totales** (los subtotales y totales de la propia tabla deben coincidir con la suma de filas). Anotar el resultado en `docs/cotejo_transcripciones_D6.md`.
4. Reconstruir: `python scripts/build_data.py` y `python scripts/expanded_data.py` (según el origen).
5. Validar: `python tests/validate_data.py`, `node tests/stats.test.js` y, si se tocó el ESS, `python tests/ess_crosscheck.py`.
6. Actualizar esta ficha (fecha, estado de verificación) y los avisos de la aplicación si cambia una definición o una fecha de referencia.
7. No añadir ficheros de guion ni material docente al repositorio (solo aplicaciones y READMEs).

Reglas metodológicas que no deben cambiar en una actualización: no se calculan valores p en datos administrativos agregados (solo en microdatos de encuesta, con aviso de muestreo aleatorio simple sin ponderar); no se imputan denominadores ausentes; no se corrigen discrepancias entre fuentes, se documentan.

## Resumen del estado de verificación

| Estado | Archivos |
|---|---|
| Transcripciones cotejadas | `espana_nacionalidad_2024.csv`, `francia_detenidos_tabla19.csv`, `francia_ecroues_tabla20.csv`, `ine_censo_2026_nacionalidades.csv`, `ine_condenados_nota2025.csv`, y los años 2022 y 2023 de `es_nacionalidad_pdf_2020_2022_2023.csv` |
| Transcripciones pendientes de cotejo | año 2020 de `es_nacionalidad_pdf_2020_2022_2023.csv` (falta el Anuario 2020); `fiscalia_memoria2026_extranjeros.csv` (falta el documento) |
| Originales descargados | Eurostat (11 JSON), Anuarios 2021 y 2025 (Excel), mensuales franceses, INE Tempus, Madrid, Inglaterra y Gales |
| Microdatos ESS | subconjunto cotejado con el archivo oficial registro a registro (véase la ficha ESS) |


## Eurostat

### `data/raw/crim_pris_ctz.json`

| Campo | Contenido |
|---|---|
| Institución | Eurostat (Comisión Europea) |
| Contenido | Personas recluidas por jurisdicción, año y ciudadanía (nacional, extranjera, total). |
| Tipo | Original descargado |
| URL | https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/crim_pris_ctz?lang=EN |
| Recuperación | 2026-12-02 |
| Bytes | 49.267 |
| SHA-256 | `522ad6af38fffe1c99d0c410f4438d704e2afb6c8f3be7147e57cc9c10c07e42` |
| Alimenta | `crim_pris_ctz.csv`; `eu_panel` (total, nacionales, extranjeros) |
| Verificación | Original descargado por API; huella registrada. Metadatos de referencia (SIMS «crim», 29-04-2026) leídos: fechas de referencia y definición de «persons held» (`docs/eurostat_metadatos.md`). No hay cotejo celda a celda contra la base en línea; la comprobación es `tests/validate_data.py`. |
| Riesgos de interpretación | Fechas de referencia distintas del 31 de diciembre en varios países; recuento de un solo día; definiciones nacionales distintas. Sin comentarios por país sobre población reclusa en la ficha SIMS (D3 resuelta en lo esencial). |
| Cómo actualizar | `python scripts/download_sources.py --refresh-eurostat` (conserva copia `.bak`; aborta si ya existe una), después `python scripts/source_inventory.py`, `python scripts/build_data.py`, `python tests/validate_data.py` y `node tests/stats.test.js`. Revisar si cambian los años de referencia y las notas por país. |

### `data/raw/crim_pris_age.json`

| Campo | Contenido |
|---|---|
| Institución | Eurostat (Comisión Europea) |
| Contenido | Personas recluidas por jurisdicción, año, edad y sexo. |
| Tipo | Original descargado |
| URL | https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/crim_pris_age?lang=EN |
| Recuperación | 2026-12-02 |
| Bytes | 140.489 |
| SHA-256 | `a26d85ed8e76429674d69d9ef64ffba5d26e7df2604b2efe22307f615211af0c` |
| Alimenta | `crim_pris_age.csv`; `eu_panel` (mujeres) |
| Verificación | Original descargado por API; huella registrada. Metadatos de referencia (SIMS «crim», 29-04-2026) leídos: fechas de referencia y definición de «persons held» (`docs/eurostat_metadatos.md`). No hay cotejo celda a celda contra la base en línea; la comprobación es `tests/validate_data.py`. |
| Riesgos de interpretación | Fechas de referencia distintas del 31 de diciembre en varios países; recuento de un solo día; definiciones nacionales distintas. Sin comentarios por país sobre población reclusa en la ficha SIMS (D3 resuelta en lo esencial). |
| Cómo actualizar | `python scripts/download_sources.py --refresh-eurostat` (conserva copia `.bak`; aborta si ya existe una), después `python scripts/source_inventory.py`, `python scripts/build_data.py`, `python tests/validate_data.py` y `node tests/stats.test.js`. Revisar si cambian los años de referencia y las notas por país. |

### `data/raw/crim_pris_tri.json`

| Campo | Contenido |
|---|---|
| Institución | Eurostat (Comisión Europea) |
| Contenido | Personas recluidas por situación procesal (preventivas / con sentencia). |
| Tipo | Original descargado |
| URL | https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/crim_pris_tri?lang=EN |
| Recuperación | 2026-12-02 |
| Bytes | 40.481 |
| SHA-256 | `2ad1dded3b2d95f91b3c7c1c1de619f3ab72a80cca6427b6d69ca68b04ed4b8f` |
| Alimenta | `crim_pris_tri.csv`; `eu_panel` (preventivos y % de preventivos, denominador de la misma tabla) |
| Verificación | Original descargado por API; huella registrada. Metadatos de referencia (SIMS «crim», 29-04-2026) leídos: fechas de referencia y definición de «persons held» (`docs/eurostat_metadatos.md`). No hay cotejo celda a celda contra la base en línea; la comprobación es `tests/validate_data.py`. |
| Riesgos de interpretación | Fechas de referencia distintas del 31 de diciembre en varios países; recuento de un solo día; definiciones nacionales distintas. Sin comentarios por país sobre población reclusa en la ficha SIMS (D3 resuelta en lo esencial). |
| Cómo actualizar | `python scripts/download_sources.py --refresh-eurostat` (conserva copia `.bak`; aborta si ya existe una), después `python scripts/source_inventory.py`, `python scripts/build_data.py`, `python tests/validate_data.py` y `node tests/stats.test.js`. Revisar si cambian los años de referencia y las notas por país. |

### `data/raw/crim_pris_off.json`

| Campo | Contenido |
|---|---|
| Institución | Eurostat (Comisión Europea) |
| Contenido | Personas recluidas por delito (solo los cuatro delitos ICCS seleccionados por Eurostat) y sexo. No es el total de delitos. |
| Tipo | Original descargado |
| URL | https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/crim_pris_off?lang=EN |
| Recuperación | 2026-12-02 |
| Bytes | 105.888 |
| SHA-256 | `65777dab9d2a58fa079c2c31cbdc405a9fb295e1f7110d796dfe23b4bcc06808` |
| Alimenta | `crim_pris_off.csv` |
| Verificación | Original descargado por API; huella registrada. Metadatos de referencia (SIMS «crim», 29-04-2026) leídos: fechas de referencia y definición de «persons held» (`docs/eurostat_metadatos.md`). No hay cotejo celda a celda contra la base en línea; la comprobación es `tests/validate_data.py`. |
| Riesgos de interpretación | Fechas de referencia distintas del 31 de diciembre en varios países; recuento de un solo día; definiciones nacionales distintas. Sin comentarios por país sobre población reclusa en la ficha SIMS (D3 resuelta en lo esencial). |
| Cómo actualizar | `python scripts/download_sources.py --refresh-eurostat` (conserva copia `.bak`; aborta si ya existe una), después `python scripts/source_inventory.py`, `python scripts/build_data.py`, `python tests/validate_data.py` y `node tests/stats.test.js`. Revisar si cambian los años de referencia y las notas por país. |

### `data/raw/crim_pris_cap.json`

| Campo | Contenido |
|---|---|
| Institución | Eurostat (Comisión Europea) |
| Contenido | Capacidad oficial y ocupación de los centros. |
| Tipo | Original descargado |
| URL | https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/crim_pris_cap?lang=EN |
| Recuperación | 2026-12-02 |
| Bytes | 34.207 |
| SHA-256 | `726daf5ac151e0d033fa755bf0c9c850315b797c9d2a8f9dffde919319400c3a` |
| Alimenta | `crim_pris_cap.csv`; `eu_panel` (capacidad, ocupación) |
| Verificación | Original descargado por API; huella registrada. Metadatos de referencia (SIMS «crim», 29-04-2026) leídos: fechas de referencia y definición de «persons held» (`docs/eurostat_metadatos.md`). No hay cotejo celda a celda contra la base en línea; la comprobación es `tests/validate_data.py`. |
| Riesgos de interpretación | Fechas de referencia distintas del 31 de diciembre en varios países; recuento de un solo día; definiciones nacionales distintas. Sin comentarios por país sobre población reclusa en la ficha SIMS (D3 resuelta en lo esencial). |
| Cómo actualizar | `python scripts/download_sources.py --refresh-eurostat` (conserva copia `.bak`; aborta si ya existe una), después `python scripts/source_inventory.py`, `python scripts/build_data.py`, `python tests/validate_data.py` y `node tests/stats.test.js`. Revisar si cambian los años de referencia y las notas por país. |

### `data/raw/crim_just_ctz.json`

| Campo | Contenido |
|---|---|
| Institución | Eurostat (Comisión Europea) |
| Contenido | Personas investigadas, procesadas y condenadas por ciudadanía. |
| Tipo | Original descargado |
| URL | https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/crim_just_ctz?lang=EN |
| Recuperación | 2026-12-02 |
| Bytes | 110.689 |
| SHA-256 | `982b7e8fa99fb85f33e1b66b4414ce66d1595a27decc55abcfe513a3e2394151` |
| Alimenta | `crim_just_ctz.csv` |
| Verificación | Original descargado por API; huella registrada. Metadatos de referencia (SIMS «crim», 29-04-2026) leídos: fechas de referencia y definición de «persons held» (`docs/eurostat_metadatos.md`). No hay cotejo celda a celda contra la base en línea; la comprobación es `tests/validate_data.py`. |
| Riesgos de interpretación | Fechas de referencia distintas del 31 de diciembre en varios países; recuento de un solo día; definiciones nacionales distintas. Sin comentarios por país sobre población reclusa en la ficha SIMS (D3 resuelta en lo esencial). |
| Cómo actualizar | `python scripts/download_sources.py --refresh-eurostat` (conserva copia `.bak`; aborta si ya existe una), después `python scripts/source_inventory.py`, `python scripts/build_data.py`, `python tests/validate_data.py` y `node tests/stats.test.js`. Revisar si cambian los años de referencia y las notas por país. |

### `data/raw/crim_just_sex.json`

| Campo | Contenido |
|---|---|
| Institución | Eurostat (Comisión Europea) |
| Contenido | Personas investigadas, procesadas y condenadas por sexo. |
| Tipo | Original descargado |
| URL | https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/crim_just_sex?lang=EN |
| Recuperación | 2026-12-02 |
| Bytes | 130.458 |
| SHA-256 | `befa492adff2a28ef72a425adf6c24d4998bf7560b4377a1f98ef074d6af9def` |
| Alimenta | `crim_just_sex.csv` |
| Verificación | Original descargado por API; huella registrada. Metadatos de referencia (SIMS «crim», 29-04-2026) leídos: fechas de referencia y definición de «persons held» (`docs/eurostat_metadatos.md`). No hay cotejo celda a celda contra la base en línea; la comprobación es `tests/validate_data.py`. |
| Riesgos de interpretación | Fechas de referencia distintas del 31 de diciembre en varios países; recuento de un solo día; definiciones nacionales distintas. Sin comentarios por país sobre población reclusa en la ficha SIMS (D3 resuelta en lo esencial). |
| Cómo actualizar | `python scripts/download_sources.py --refresh-eurostat` (conserva copia `.bak`; aborta si ya existe una), después `python scripts/source_inventory.py`, `python scripts/build_data.py`, `python tests/validate_data.py` y `node tests/stats.test.js`. Revisar si cambian los años de referencia y las notas por país. |

### `data/raw/crim_just_age.json`

| Campo | Contenido |
|---|---|
| Institución | Eurostat (Comisión Europea) |
| Contenido | Personas investigadas, procesadas y condenadas por edad. |
| Tipo | Original descargado |
| URL | https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/crim_just_age?lang=EN |
| Recuperación | 2026-12-02 |
| Bytes | 135.526 |
| SHA-256 | `48f5f84afddb209e10bf60fd7cc3cef1394860c27988b81e8a51eaed900388f3` |
| Alimenta | `crim_just_age.csv` |
| Verificación | Original descargado por API; huella registrada. Metadatos de referencia (SIMS «crim», 29-04-2026) leídos: fechas de referencia y definición de «persons held» (`docs/eurostat_metadatos.md`). No hay cotejo celda a celda contra la base en línea; la comprobación es `tests/validate_data.py`. |
| Riesgos de interpretación | Fechas de referencia distintas del 31 de diciembre en varios países; recuento de un solo día; definiciones nacionales distintas. Sin comentarios por país sobre población reclusa en la ficha SIMS (D3 resuelta en lo esencial). |
| Cómo actualizar | `python scripts/download_sources.py --refresh-eurostat` (conserva copia `.bak`; aborta si ya existe una), después `python scripts/source_inventory.py`, `python scripts/build_data.py`, `python tests/validate_data.py` y `node tests/stats.test.js`. Revisar si cambian los años de referencia y las notas por país. |

### `data/raw/migr_pop1ctz.json`

| Campo | Contenido |
|---|---|
| Institución | Eurostat (Comisión Europea) |
| Contenido | Población residente a 1 de enero por ciudadanía (total, nacionales, extranjeros y apátridas), desde 2008, todos los países. |
| Tipo | Original descargado |
| URL | https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/migr_pop1ctz?lang=EN&age=TOTAL&sex=T&citizen=TOTAL&citizen=FOR_STLS&citizen=NAT&sinceTimePeriod=2008 |
| Recuperación | 2026-12-02 |
| Bytes | 32.182 |
| SHA-256 | `c250568f0b144fc29ea3da9c9bfbc04878de9ead43bcb257d46d1b69ae7c8ff5` |
| Alimenta | `eu_panel` (columnas de residentes) |
| Verificación | Original descargado por API; huella registrada. Sin cotejo celda a celda contra la base en línea. |
| Riesgos de interpretación | Fecha demográfica 1 de enero del año siguiente al del stock penitenciario; el universo del numerador (internos) y del denominador (residentes) no coinciden. Sin imputación si falta coincidencia. |
| Cómo actualizar | `python scripts/download_sources.py --refresh-eurostat` (conserva copia `.bak`; aborta si ya existe una), después `python scripts/source_inventory.py`, `python scripts/build_data.py`, `python tests/validate_data.py` y `node tests/stats.test.js`. Revisar si cambian los años de referencia y las notas por país. |

### `data/raw/migr_pop1ctz_es.json`

| Campo | Contenido |
|---|---|
| Institución | Eurostat (Comisión Europea) |
| Contenido | Población residente en España por ciudadanía desde 2024. |
| Tipo | Original descargado |
| URL | https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/migr_pop1ctz?lang=EN&age=TOTAL&sex=T&geo=ES&sinceTimePeriod=2024 |
| Recuperación | 2026-12-02 |
| Bytes | 14.458 |
| SHA-256 | `7efba50872ad3d7cdb618dadc296826d2a79024dc1bfbcb04b6a21d931685ea1` |
| Alimenta | `es_residentes` (denominadores) |
| Verificación | Original descargado por API; huella registrada. Sin cotejo celda a celda contra la base en línea. |
| Riesgos de interpretación | Fecha demográfica 1 de enero del año siguiente al del stock penitenciario; el universo del numerador (internos) y del denominador (residentes) no coinciden. Sin imputación si falta coincidencia. |
| Cómo actualizar | `python scripts/download_sources.py --refresh-eurostat` (conserva copia `.bak`; aborta si ya existe una), después `python scripts/source_inventory.py`, `python scripts/build_data.py`, `python tests/validate_data.py` y `node tests/stats.test.js`. Revisar si cambian los años de referencia y las notas por país. |

### `data/raw/migr_pop1ctz_es_extended.json`

| Campo | Contenido |
|---|---|
| Institución | Eurostat (Comisión Europea) |
| Contenido | Población residente en España por ciudadanía desde 2012. |
| Tipo | Original descargado |
| URL | https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/migr_pop1ctz?lang=EN&age=TOTAL&sex=T&geo=ES&sinceTimePeriod=2012 |
| Recuperación | 2026-12-02 |
| Bytes | 24.917 |
| SHA-256 | `1882da3e27a6a7ec87a38fcb20d779a08c82a1601107b87305193de72b051ceb` |
| Alimenta | `es_residentes_ampliado` (denominadores) |
| Verificación | Original descargado por API; huella registrada. Sin cotejo celda a celda contra la base en línea. |
| Riesgos de interpretación | Fecha demográfica 1 de enero del año siguiente al del stock penitenciario; el universo del numerador (internos) y del denominador (residentes) no coinciden. Sin imputación si falta coincidencia. |
| Cómo actualizar | `python scripts/download_sources.py --refresh-eurostat` (conserva copia `.bak`; aborta si ya existe una), después `python scripts/source_inventory.py`, `python scripts/build_data.py`, `python tests/validate_data.py` y `node tests/stats.test.js`. Revisar si cambian los años de referencia y las notas por país. |

## Ministerio del Interior (España)

### `data/raw/espana_2025.xlsx`

| Campo | Contenido |
|---|---|
| Institución | Ministerio del Interior (Secretaría General de Instituciones Penitenciarias) |
| Contenido | Anuario Estadístico del Interior 2025, apartado 4.1, todas las hojas de población reclusa. |
| Tipo | Original descargado |
| URL | https://www.interior.gob.es/opencms/pdf/archivos-y-documentacion/documentacion-y-publicaciones/anuarios-y-estadisticas/anuarios-estadisticos-anteriores/anuario-estadistico-de-2025/Tablas_apartado_4_1.xlsx |
| Recuperación | 2026-12-02 |
| Bytes | 186.515 |
| SHA-256 | `1afea5d37102a2bf340d28116471850e5a1cb02b8aa3f6b271c6e65590cdcebb` |
| Alimenta | `es_serie`, `es_procesal`, `es_grado`, `es_edad_penados`, `es_edad_preventivos`, `es_delitos`, `es_ccaa`, `es_nacionalidad` (año 2025) |
| Verificación | Original descargado (Excel oficial del Ministerio del Interior); huella registrada. Sin cotejo manual celda a celda: el archivo es la propia fuente. |
| Riesgos de interpretación | Corte a 31 de diciembre. La administración competente (Estado, Cataluña, País Vasco) debe sumarse con cuidado: «España (total)» ya las contiene. `es_ccaa` es localización del centro, no domicilio. |
| Cómo actualizar | Descargar el Excel de la edición nueva (la URL cambia por año), registrar en `source_inventory.py`, reconstruir y validar. Comprobar que la numeración de hojas y tablas no cambió. |

### `data/raw/expanded/es_2021.xlsx`

| Campo | Contenido |
|---|---|
| Institución | Ministerio del Interior |
| Contenido | Anuario Estadístico del Interior 2021, apartado 4.1. |
| Tipo | Original descargado |
| URL | https://www.interior.gob.es/opencms/pdf/archivos-y-documentacion/documentacion-y-publicaciones/anuarios-y-estadisticas/anuarios-estadisticos-anteriores/anuario-estadistico-de-2021/04_Tablas_apartado_4_1.xlsx |
| Recuperación | 2026-12-02 |
| Bytes | 53.478 |
| SHA-256 | `349bec688bceb229311d167cbfdadeecbe42729936c47522fb96bcda660b0444` |
| Alimenta | `es_nacionalidad_ampliada`, `es_serie` (histórico) |
| Verificación | Original descargado (Excel oficial del Ministerio del Interior); huella registrada. Sin cotejo manual celda a celda: el archivo es la propia fuente. |
| Riesgos de interpretación | Histórico; las categorías de nacionalidad pueden diferir entre ediciones. |
| Cómo actualizar | No requiere actualización (edición cerrada); solo conservar. |

### `data/raw/espana_nacionalidad_2024.csv`

| Campo | Contenido |
|---|---|
| Institución | Ministerio del Interior |
| Contenido | Tabla 4-1-14, población reclusa extranjera a 31/12/2024 por nacionalidad y sexo (34 filas de datos). |
| Tipo | Transcripción |
| URL | https://www.interior.gob.es/opencms/pdf/archivos-y-documentacion/documentacion-y-publicaciones/anuarios-y-estadisticas/ultimo-anuario-estadistico/Anuario-Estadistico-2024_web.pdf#page=399 |
| Recuperación | 2026-12-02 |
| Bytes | 545 |
| SHA-256 | `31cbb5e102c844c3f1129c9df28c28a137dfe7287c7a9043c3d0108b479a76a2` |
| Alimenta | `es_nacionalidad` (año 2024) |
| Verificación | **Cotejada (3-12-2026)** con `Anuario-Estadistico-2024_web.pdf`, pág. 399: 34 de 34 filas coinciden en hombres y mujeres; totales 18.213 / 1.126 / 19.339 y subtotal UE 3.031 / 232 / 3.263 cuadran con la suma. La tabla original tiene 36 filas (34 + subtotal «Unión Europea» + «Total»); el CSV excluye las dos agregadas. |
| Riesgos de interpretación | Solo población extranjera: el total general por sexo está en la tabla 4-1-15 (2024: 55.103 hombres, 4.123 mujeres, 59.226). «Otra» es categoría residual. |
| Cómo actualizar | Con el anuario nuevo: transcribir la tabla 4-1-14 con extracción por posición (PyMuPDF; `pdftotext -layout` desalinea filas y corrompe tildes), comparar celda a celda y registrar el cotejo en `docs/cotejo_transcripciones_D6.md`. |
| Nota del inventario | Tabla 4-1-14 |

### `data/raw/expanded/es_nacionalidad_pdf_2020_2022_2023.csv`

| Campo | Contenido |
|---|---|
| Institución | Ministerio del Interior |
| Contenido | Tabla 4-1-14 de los anuarios 2020, 2022 y 2023 (34 filas por año). |
| Tipo | Transcripción |
| URL | https://www.interior.gob.es/opencms/pdf/archivos-y-documentacion/documentacion-y-publicaciones/publicaciones-descargables/publicaciones-periodicas/anuario-estadistico-del-ministerio-del-interior/Anuario_estadistico_2020_126150729_VF.pdf#page=314 ; https://www.interior.gob.es/opencms/pdf/archivos-y-documentacion/documentacion-y-publicaciones/publicaciones-descargables/publicaciones-periodicas/anuario-estadistico-del-ministerio-del-interior/Anuario_estadistico_2022_126150729_vf.pdf#page=326 ; https://www.interior.gob.es/opencms/pdf/archivos-y-documentacion/documentacion-y-publicaciones/anuarios-y-estadisticas/ultimo-anuario-estadistico/Anuario_estadistico_2023_126150729_Prov.pdf#page=315 |
| Recuperación | 2026-12-02 |
| Bytes | 2.423 |
| SHA-256 | `31df498d7d994398fc4d32489a18dac90bfc257c2998611d610df35c7d4996f9` |
| Alimenta | `es_nacionalidad_ampliada` |
| Verificación | **Cotejada parcialmente (3-12-2026):** 2022 con el PDF y el Excel oficiales (págs. 326–327) y 2023 con el Excel oficial; ambas coinciden. **2020 sin cotejar** (falta `Anuario_estadistico_2020_126150729_VF.pdf`, pág. 314). |
| Riesgos de interpretación | Tres años con definiciones de nacionalidad posiblemente distintas; comprobar subtotales. |
| Cómo actualizar | Aportar el PDF de 2020 y repetir el cotejo. Para 2023 conviene obtener también el PDF. |
| Nota del inventario | Tabla 4-1-14, páginas consecutivas cuando corresponde; totales validados |

## Ministère de la Justice (Francia)

### `data/raw/francia_detenidos_tabla19.csv`

| Campo | Contenido |
|---|---|
| Institución | Ministère de la Justice |
| Contenido | Tabla 19: personas detenidas por nacionalidad a 1 de enero, 2015–2026 (12 filas). |
| Tipo | Transcripción |
| URL | https://www.justice.gouv.fr/sites/default/files/2026-03/series_statistiques_ppsmj.pdf#page=29 |
| Recuperación | 2026-12-02 |
| Bytes | 310 |
| SHA-256 | `14d8834a9dfd886d26daea741794b8cbc4049b81b624bb8755e8b4d6720564da` |
| Alimenta | `fr_detenidos` |
| Verificación | **Cotejada (3-12-2026)** con `series_statistiques_ppsmj.pdf`, pág. 29: 12 de 12 filas coinciden; en todas, nacionales + extranjeros = total. |
| Riesgos de interpretación | «Détenues» (presencia física). 2015 es una reconstrucción retrospectiva desde Genesis (nota ** de la fuente). Extranjeros incluye apátridas y nacionalidades mal definidas. |
| Cómo actualizar | Con la edición nueva del PDF: cotejar la tabla 19 y añadir la fila del año. |

### `data/raw/francia_ecroues_tabla20.csv`

| Campo | Contenido |
|---|---|
| Institución | Ministère de la Justice |
| Contenido | Tabla 20: personas bajo écrou de nacionalidad extranjera por país/grupo, 1 de enero de 2006, 2016 y 2026 (9 filas de datos; la tabla tiene 12). |
| Tipo | Transcripción |
| URL | https://www.justice.gouv.fr/sites/default/files/2026-03/series_statistiques_ppsmj.pdf#page=30 |
| Recuperación | 2026-12-02 |
| Bytes | 291 |
| SHA-256 | `04e2d4d9de697a52ae6817ffe0f43b29afab6fa6365bbc37e480ad0e404e5029` |
| Alimenta | `fr_ecroues` |
| Verificación | **Cotejada (3-12-2026)** con la pág. 30: 9 de 9 filas coinciden; sumadas con los subtotales Europa (2016: 5.802; 2026: 6.027) reproducen los totales 8.597, 14.840 y 22.765. El CSV excluye «Ensemble», «Europe» y «Afrique» (subtotales). |
| Riesgos de interpretación | «Écroués» (incluye no detenidos físicamente): las extranjeras de 2026 son 22.765 aquí frente a 21.269 «détenues» en la tabla 19; no mezclar. Europa figura con 0 en 2006 (no disponible); ese año no es comparable en Europa. |
| Cómo actualizar | Igual que la tabla 19. Existe también un `.xlsx` completo de la serie (véase `docs/fuentes.json`). |

### `data/raw/expanded/fr_month_01022026.xlsx`

| Campo | Contenido |
|---|---|
| Institución | Ministère de la Justice (DAP) |
| Contenido | Estadística mensual de establecimientos y personas bajo écrou, corte 01/02/2026. |
| Tipo | Original descargado |
| URL | https://www.justice.gouv.fr/sites/default/files/2026-03/statistique_etablissements_personnes_ecrouees_01022026.xlsx |
| Recuperación | 2026-12-02 |
| Bytes | 1.091.730 |
| SHA-256 | `2a58bad0ad0fa6a3bb070ecd1d87d8bbbfe9c6c508119bc0fb78c82f9f015929` |
| Alimenta | `fr_mensual` |
| Verificación | Original descargado (Excel oficial del Ministère de la Justice); huella registrada. Sin cotejo manual celda a celda. |
| Riesgos de interpretación | Meses no consecutivos (faltan marzo, abril, junio y septiembre en el repositorio): no tratar como serie completa. Écroués ≠ détenus. |
| Cómo actualizar | Descargar el mensual nuevo (la URL contiene año-mes de publicación), registrar y reconstruir. |

### `data/raw/expanded/fr_month_01052026.xlsx`

| Campo | Contenido |
|---|---|
| Institución | Ministère de la Justice (DAP) |
| Contenido | Estadística mensual de establecimientos y personas bajo écrou, corte 01/05/2026. |
| Tipo | Original descargado |
| URL | https://www.justice.gouv.fr/sites/default/files/2026-05/statistique_etablissements_personnes_ecrouees_01052026.xlsx |
| Recuperación | 2026-12-02 |
| Bytes | 1.088.894 |
| SHA-256 | `880cd020438eb944039c44de0fcce4ed9db9163a6880988cb5452d9c0b367890` |
| Alimenta | `fr_mensual` |
| Verificación | Original descargado (Excel oficial del Ministère de la Justice); huella registrada. Sin cotejo manual celda a celda. |
| Riesgos de interpretación | Meses no consecutivos (faltan marzo, abril, junio y septiembre en el repositorio): no tratar como serie completa. Écroués ≠ détenus. |
| Cómo actualizar | Descargar el mensual nuevo (la URL contiene año-mes de publicación), registrar y reconstruir. |

### `data/raw/expanded/fr_month_01072026.xlsx`

| Campo | Contenido |
|---|---|
| Institución | Ministère de la Justice (DAP) |
| Contenido | Estadística mensual de establecimientos y personas bajo écrou, corte 01/07/2026. |
| Tipo | Original descargado |
| URL | https://www.justice.gouv.fr/sites/default/files/2026-07/statistique_etablissements_personnes_ecrouees_01072026.xlsx |
| Recuperación | 2026-12-02 |
| Bytes | 1.113.418 |
| SHA-256 | `477b6e4daf2c53bb0d9c8e35cc4ee3ecc4eaf7764fa5b4343525e5f289cee010` |
| Alimenta | `fr_mensual` |
| Verificación | Original descargado (Excel oficial del Ministère de la Justice); huella registrada. Sin cotejo manual celda a celda. |
| Riesgos de interpretación | Meses no consecutivos (faltan marzo, abril, junio y septiembre en el repositorio): no tratar como serie completa. Écroués ≠ détenus. |
| Cómo actualizar | Descargar el mensual nuevo (la URL contiene año-mes de publicación), registrar y reconstruir. |

### `data/raw/expanded/fr_month_01082026.xlsx`

| Campo | Contenido |
|---|---|
| Institución | Ministère de la Justice (DAP) |
| Contenido | Estadística mensual de establecimientos y personas bajo écrou, corte 01/08/2026. |
| Tipo | Original descargado |
| URL | https://www.justice.gouv.fr/sites/default/files/2026-08/statistique_etablissements_personnes_ecrouees_01082026.xlsx |
| Recuperación | 2026-12-02 |
| Bytes | 1.044.186 |
| SHA-256 | `d6828b37792a28bff3c2aefc98039c838ded9790574298a8e767c5259e25647d` |
| Alimenta | `fr_mensual` |
| Verificación | Original descargado (Excel oficial del Ministère de la Justice); huella registrada. Sin cotejo manual celda a celda. |
| Riesgos de interpretación | Meses no consecutivos (faltan marzo, abril, junio y septiembre en el repositorio): no tratar como serie completa. Écroués ≠ détenus. |
| Cómo actualizar | Descargar el mensual nuevo (la URL contiene año-mes de publicación), registrar y reconstruir. |

### `data/raw/expanded/fr_month_01102026.xlsx`

| Campo | Contenido |
|---|---|
| Institución | Ministère de la Justice (DAP) |
| Contenido | Estadística mensual de establecimientos y personas bajo écrou, corte 01/10/2026. |
| Tipo | Original descargado |
| URL | https://www.justice.gouv.fr/sites/default/files/2026-11/statistique_etablissements_personnes_ecrouees_01102026.xlsx |
| Recuperación | 2026-12-02 |
| Bytes | 1.067.872 |
| SHA-256 | `8984964ead6f6bbbd97039e9f468d44850a9f401c3e07926bb1128b60e4b361f` |
| Alimenta | `fr_mensual` |
| Verificación | Original descargado (Excel oficial del Ministère de la Justice); huella registrada. Sin cotejo manual celda a celda. |
| Riesgos de interpretación | Meses no consecutivos (faltan marzo, abril, junio y septiembre en el repositorio): no tratar como serie completa. Écroués ≠ détenus. |
| Cómo actualizar | Descargar el mensual nuevo (la URL contiene año-mes de publicación), registrar y reconstruir. |

### `data/raw/expanded/fr_month_01112026.xlsx`

| Campo | Contenido |
|---|---|
| Institución | Ministère de la Justice (DAP) |
| Contenido | Estadística mensual de establecimientos y personas bajo écrou, corte 01/11/2026. |
| Tipo | Original descargado |
| URL | https://www.justice.gouv.fr/sites/default/files/2026-11/statistique_etablissements_personnes_ecrouees_01112026.xlsx |
| Recuperación | 2026-12-02 |
| Bytes | 1.082.413 |
| SHA-256 | `2b98745531a1199d85418174d85b027e6772d922d0146d08dd2bac5d5e5f9f41` |
| Alimenta | `fr_mensual` |
| Verificación | Original descargado (Excel oficial del Ministère de la Justice); huella registrada. Sin cotejo manual celda a celda. |
| Riesgos de interpretación | Meses no consecutivos (faltan marzo, abril, junio y septiembre en el repositorio): no tratar como serie completa. Écroués ≠ détenus. |
| Cómo actualizar | Descargar el mensual nuevo (la URL contiene año-mes de publicación), registrar y reconstruir. |

## INE y Fiscalía (España)

### `data/raw/expanded/ine_censo_2026_nacionalidades.csv`

| Campo | Contenido |
|---|---|
| Institución | INE |
| Contenido | Nota de prensa «Censo Anual de Población. Primeros resultados 2026» (24-11-2026): 20 nacionalidades principales, 2025 y 2026. |
| Tipo | Transcripción |
| URL | https://www.ine.es/dyngs/Prensa/Censo22026.htm |
| Recuperación | 2026-12-02 |
| Bytes | 474 |
| SHA-256 | `258d2749d5accf1eb2e4a2580bcdeb51d29452b1c3a4d66ad11c8d2e6501dc7e` |
| Alimenta | `ine_censo_nacionalidad`, `es_residentes_ampliado`, `es_censo_stock` |
| Verificación | **Cotejada (3-12-2026)** con `Censo22026.pdf` (8 págs.; tabla en pág. 3): 20 de 20 filas, ambos años, coinciden. La pág. 2 aporta el stock total (49.618.622; 7.278.134 extranjeras). **Precaución:** el `Censo22026.pdf` utilizado en el cotejo es una copia guardada de nuevo tras la descarga (fecha de modificación interna del 3-12-2026), no el original byte a byte; conviene volver a descargarlo y repetir el cotejo de las 20 filas. |
| Riesgos de interpretación | Cifras provisionales («primeros resultados»); la serie de 2025 puede revisarse. Sin fila de total en la tabla de nacionalidades. |
| Cómo actualizar | Cuando el INE publique la nota del censo siguiente, añadir el año, cotejar y comprobar que no se haya revisado la serie anterior. |
| Nota del inventario | 20 nacionalidades principales; el censo agregado 2025/26 se obtiene de la misma nota |

### `data/raw/expanded/ine_condenados_nota2025.csv`

| Campo | Contenido |
|---|---|
| Institución | INE |
| Contenido | Nota «Estadística de la Población Condenada, año 2025» (14-07-2026): personas adultas condenadas por sexo, 2021–2025 (5 filas). |
| Tipo | Transcripción |
| URL | https://www.ine.es/dyngs/Prensa/EPCAEPCM2025.htm |
| Recuperación | 2026-12-02 |
| Bytes | 152 |
| SHA-256 | `5bbe542331d18cf33f0e258224455e814f8171ee336261b01caf0b01f1b638b4` |
| Alimenta | `ine_condenados_nota` |
| Verificación | **Cotejada (3-12-2026)** con la nota en PDF (pág. 1): 5 de 5 filas coinciden. |
| Riesgos de interpretación | Personas condenadas, no internas. |
| Cómo actualizar | Cada julio, con la nota nueva: añadir el año y cotejar. |
| Nota del inventario | Personas adultas condenadas por sexo |

### `data/raw/expanded/ine_25998.json`

| Campo | Contenido |
|---|---|
| Institución | INE (Estadística de Condenados) |
| Contenido | Delitos (no personas) por sexo, API Tempus, tabla 25998. |
| Tipo | Original descargado |
| URL | https://servicios.ine.es/wstempus/js/ES/DATOS_TABLA/25998 |
| Recuperación | 2026-12-02 |
| Bytes | 273.082 |
| SHA-256 | `f91ce4c71a44d79c44799880bf4c0a946b4b5e0749bf0ea1919d50163eb6603c` |
| Alimenta | `ine_delitos_sexo` |
| Verificación | Original descargado; huella registrada. Sin cotejo manual. |
| Riesgos de interpretación | Cuenta infracciones, no personas: no comparar con stocks penitenciarios. |
| Cómo actualizar | Volver a pedir `DATOS_TABLA/25998`, registrar y reconstruir. |
| Nota del inventario | Delitos por sexo. No personas. |

### `data/raw/expanded/ine_49050.json`

| Campo | Contenido |
|---|---|
| Institución | INE (Estadística de Condenados) |
| Contenido | Delitos (no personas) por grupo de nacionalidad, API Tempus, tabla 49050. |
| Tipo | Original descargado |
| URL | https://servicios.ine.es/wstempus/js/ES/DATOS_TABLA/49050 |
| Recuperación | 2026-12-02 |
| Bytes | 745.334 |
| SHA-256 | `b90c2819ae4b1795712f2f0aeec31e184f5bba173ef93b908acb32cbce600e21` |
| Alimenta | `ine_delitos_nacion`, `ine_delitos_detalle` |
| Verificación | Original descargado; huella registrada. Sin cotejo manual. |
| Riesgos de interpretación | Cuenta infracciones, no personas. |
| Cómo actualizar | Volver a pedir `DATOS_TABLA/49050`, registrar y reconstruir. |
| Nota del inventario | Delitos por grupo de nacionalidad, Anuario. No personas. |

### `data/raw/expanded/fiscalia_memoria2026_extranjeros.csv`

| Campo | Contenido |
|---|---|
| Institución | Fiscalía General del Estado |
| Contenido | Memoria 2026, cap. III, apartado 15.3: total de internos y extranjeros por año desde 2014 (12 filas). |
| Tipo | Transcripción |
| URL | https://www.fiscal.es/memorias/memoria2026/FISCALIA_SITE/capitulo_III/cap_III_15_3.html |
| Recuperación | 2026-12-02 |
| Bytes | 340 |
| SHA-256 | `dae8f625b66f4c47df625adbe1960c11421ddbedb01fa3bf0b576d895c8e048a` |
| Alimenta | `es_auditoria_fiscalia` |
| Verificación | **Sin cotejar**: no se dispone del documento (la fuente es una página web). Debe guardarse en PDF o HTML en el repositorio de trabajo para el cotejo. |
| Riesgos de interpretación | Fuente secundaria que reproduce datos de Instituciones Penitenciarias; no corregir discrepancias, sino documentarlas. |
| Cómo actualizar | Guardar la página, cotejar las 12 filas y comparar con el Anuario (la tabla existe para auditar la discrepancia entre ambas fuentes). |
| Nota del inventario | No corregir discrepancias de la fuente secundaria |

## Comunidad de Madrid e Inglaterra y Gales

### `data/raw/expanded/madrid.csv`

| Campo | Contenido |
|---|---|
| Institución | Comunidad de Madrid (datos abiertos) |
| Contenido | Población reclusa por centro penitenciario, nacionalidad y sexo. |
| Tipo | Original descargado |
| URL | https://datos.comunidad.madrid/dataset/90622c45-3fde-4a62-91d4-f58ed5b464bb/resource/2ad04ef1-4921-4e6e-bcb4-5423efce0475/download/poblacion-reclusa-por-centros-penitenciarios-nacionalidad-y-sexo.csv |
| Recuperación | 2026-12-02 |
| Bytes | 81.935 |
| SHA-256 | `a0c37141022b25ed03391d22b4fc11036286310ce57699582384043856c64563` |
| Alimenta | `madrid_centros` |
| Verificación | Original descargado; huella registrada. Sin cotejo manual. |
| Riesgos de interpretación | Cobertura territorial: centros de la Comunidad de Madrid. Revisar el corte temporal en la propia fuente. |
| Cómo actualizar | Descargar el CSV del recurso y registrar. |

### `data/raw/expanded/uk_population.ods`

| Campo | Contenido |
|---|---|
| Institución | Ministry of Justice (Inglaterra y Gales) |
| Contenido | Offender Management Statistics Quarterly: población reclusa a 30 de septiembre de 2026, nacionalidad, sexo, edad, situación procesal y delito. |
| Tipo | Original descargado |
| URL | https://assets.publishing.service.gov.uk/media/6ae1403fee0b648ce360628c/prison-population-30-Sept-2026.ods |
| Recuperación | 2026-12-02 |
| Bytes | 115.765 |
| SHA-256 | `4165c321e88619c7257892c8a814d0578a3384da6f62f0676ad2a3672147db2a` |
| Alimenta | `uk_nacionalidad`, `uk_nac_situacion`, `uk_mensual`, `uk_preventivos_delito`, `uk_sin_pena_delito`, `uk_penados_delito` |
| Verificación | Original descargado; huella registrada. Sin cotejo manual. |
| Riesgos de interpretación | Inglaterra y Gales, **no** Reino Unido completo. |
| Cómo actualizar | Descargar el `.ods` trimestral nuevo; revisar si cambian pestañas. |
| Nota del inventario | Inglaterra y Gales, no Reino Unido completo |

## European Social Survey, ronda 11 (España)

### `data/raw/ess/ess11_es.csv`

| Campo | Contenido |
|---|---|
| Institución | Copia del subconjunto docente del repositorio `majesus/mediaESS` (commit `1a2699034b6caeafc8c39cfd03dd6a35d51f9686`), derivado de ESS ERIC |
| Contenido | 1.844 personas de España; 38 columnas: `id`, `sexo`, `edad`, `edad_t`, `estudios`, `ingresos`, `habitat`, `laboral`, cuatro índices de valores `v_*`, nueve ítems compuestos `i_*` y 17 variables de actitud, bienestar y estilo de vida |
| URL | https://raw.githubusercontent.com/majesus/mediaESS/1a2699034b6caeafc8c39cfd03dd6a35d51f9686/data/ess11_es.csv |
| Recuperación | 2026-12-02 |
| Bytes | 238.246 |
| SHA-256 | `8b8e66e0972d737d5ca208b7563d202dcd9da8584bed8691da8256c414739c1c` |
| Alimenta | `ess11_es` (único conjunto con valores p, siempre con aviso de muestra sin ponderar ni diseño) |
| Origen oficial | ESS11 Multilevel Data, edición 1.2 (DOI `10.21338/ess11md_e01_2`, según su codebook), construido sobre el archivo integrado edición 3.0 (`name = ESS11e03`, `proddate = 02.06.2025`) |
| Verificación | **Cotejado (3-12-2026) registro a registro** con `ESS11MD_e01_2.csv` (España, `cntry = ES`, 1.844 filas): 1.844 parejas únicas por 12 claves, 0 ambiguas, 0 sin pareja; `id` es la posición de la fila ordenada por `idno` (50017–86478), no `idno`. Las distribuciones de las 37 variables coinciden. Detalle en `docs/ess11_cotejo_archivo_oficial.md` |
| Recodificaciones del subconjunto | `polintr` = 5 − oficial (4 = mucho interés); `health` = 6 − oficial (5 = muy buena); códigos de no respuesta del oficial (77, 88, 7, 8, 999, 6666, 7777, 8888, etc.) convertidos en vacío |
| Recodificaciones no documentadas en el diccionario | Hallazgo del cotejo (3-12-2026): en `laboral` pasan a vacío los códigos 5 («Permanently sick or disabled», 47 casos) y 9 («Other», 7 casos), que el codebook no marca como valores perdidos; el tramo 16–29 de `edad_t` incluye 42 casos de 16 y 17 años. Pendiente de verificar contra `mediaESS` y de declarar en el diccionario o en los avisos |
| Índices `v_*` | Medias brutas de los ítems PVQ válidos, escala 1–6 (6 = se parece mucho a la persona; inversión 7 − x), hedonismo en apertura al cambio (agrupación de Schwartz, 2003). Reproducidos en el archivo oficial: coinciden todas las filas con valor al redondear a dos decimales. Una fila (`id` 524, `idno` 59976) difiere en `v_pro` por el criterio de mínimo de ítems |
| Variables de nombre equivocado en el diccionario | El diccionario cita los ítems sin el sufijo «a» y `i_adv` como `impadv`, que no existe (es `ipadvnta`). No se modifica (copia fiel); la correspondencia está en `docs/ess11_cotejo_archivo_oficial.md` |
| `likrisk` | Variable oficial del módulo de género, escala 0–6 (0 «Not at all», 6 «Completely») según ESS11 Data Protocol ed. 1.5; no es `ipadvnt` |
| Riesgos de interpretación | Sin pesos oficiales (`dweight`, `pspwght`, `pweight`, `anweight` existen en el oficial pero no en el subconjunto) ni estratos: ningún resultado es una estimación poblacional. Los p asumen muestreo aleatorio simple. El diccionario del subconjunto no coincide con los nombres de origen |
| Licencia | Datos CC BY-NC-SA 4.0; documentación CC BY-SA 4.0 (condiciones verificadas en el aviso legal del ESS el 3-12-2026). Ver `data/AVISO_LICENCIAS_DATOS.md` y `docs/ess11_procedencia_licencia.md` |
| Cita | ESS ERIC (2025), documentación; datos: ESS11 Multilevel Data ed. 1.2 (DOI `10.21338/ess11md_e01_2`) y archivo integrado ed. 3.0 (DOI `10.21338/ess11e03_0`, **no verificado en línea**, tomado de un texto aportado por el autor). El README cita también la edición 4.1 (`10.21338/ess11e04_1`), que es la vigente y **no la usada**: debe revisarse (véase pendientes) |
| Cómo actualizar | Cualquier cambio de datos ESS exige obtener el archivo oficial, rehacer el cotejo registro a registro (script y claves de arriba), revisar los pesos y volver a ejecutar `python tests/ess_crosscheck.py` |

### `data/raw/ess/ess11_es_diccionario.csv` y `ess11_es_diccionario.json`

| Campo | Contenido |
|---|---|
| Contenido | Diccionario de las 37 variables: nombre, etiqueta, bloque, tipo, rango y recodificación declarada |
| URL | https://raw.githubusercontent.com/majesus/mediaESS/1a2699034b6caeafc8c39cfd03dd6a35d51f9686/data/ess11_es_diccionario.csv (y su `.json`) |
| SHA-256 CSV | `861afa799837323f4646cfe4b5a9683197a6f213d3f4d5b510165709a93f2c26` (4.043 B) |
| SHA-256 JSON | `6f2038da340a5b11b8a5e1fa6e3db5922925561d6f0c323d54030a5b3ad48b6a` (11.216 B) |
| Verificación | Copia fiel del original de `mediaESS`. Su contenido se contrastó con el oficial: el rango de `likrisk` y las inversiones de `polintr` y `health` son correctas; los nombres de origen son erróneos (véase arriba) |
| Cómo actualizar | No editar la copia; mantener las correcciones en `docs/ess11_cotejo_archivo_oficial.md` |

### Archivos oficiales de referencia (no incluidos en el repositorio; los conserva el autor)

| Documento | Identificación | Uso |
|---|---|---|
| `ESS11MD_e01_2.zip` / `ESS11MD_e01_2.csv` | CSV: 1.700.228.185 B, CRC32 1032397231; el SHA-256 del ZIP empieza por `39348d6e…` (valor completo en la copia del autor) | Cotejo registro a registro (46.162 casos; 1.844 de España) |
| `ESS11MD_e01_2 codebook.html` | 5.766.517 B, CRC32 3352094881 | Nombres y códigos de las variables |
| `Source_documentation_ESS11MD_ed1_2.pdf` | Aportado por el autor | Documentación del archivo multinivel |
| `ESS11_data_protocol_e01_5.pdf` | Data Protocol, edición 1.5 (octubre de 2023) | Escala de `likrisk` (0–6) |
| Aviso legal del ESS | Página consultada el 3-12-2026 | Licencias y cita |

## Documentos de referencia metodológica

| Documento | Estado | Uso |
|---|---|---|
| Ficha de metadatos «Crime and criminal justice (crim)», SIMS, Eurostat, certificada el 29-04-2026 (PDF `Crime_and_criminal_justice_crim.pdf`) | Leída (`docs/eurostat_metadatos.md`) | Fechas de referencia, definición de «persons held», representatividad |
| Schwartz, S. H. (2003). *A Proposal for Measuring Value Orientations across Nations*, cap. 7 del Questionnaire Development Package del ESS | Referencia canónica citada de memoria; **no consultada en el documento** | Agrupación de los ítems PVQ en cuatro dimensiones |
| Guía «Computing scores for the 10 human values» (ESS) | Título y URL **no verificados** | Inversión, centrado MRAT, valores perdidos |
| Guía metodológica de Eurostat de estadísticas de delincuencia (KS-GQ-24-010) y otros recursos de la página de metadatos | Citados por el autor; **no leídos** | Definiciones y calidad |

## Pendientes consolidados (3 de diciembre de 2026)

| Pendiente | Qué hace falta |
|---|---|
| D6, año 2020 del histórico de nacionalidad | `Anuario_estadistico_2020_126150729_VF.pdf`, pág. 314 |
| D6, Fiscalía 2026 (12 filas) | Memoria de la Fiscalía 2026, cap. III, apartado 15.3, guardada en PDF o HTML |
| Cita de datos ESS | Confirmar en el DOI el título y el año del archivo multinivel 1.2 y del integrado 3.0; decidir qué edición cita el README (4.1 vs 3.0) |
| Referencias metodológicas del ESS | Verificar título y URL de la guía de cálculo de valores; sin ellas no se citan |
| Criterio de ítems mínimos en `v_pro` | Script de `mediaESS` o decisión de adoptar una regla explícita |
| Ponderación | Incorporar `pspwght` (mejora opcional; requiere decidir cómo ponderar cada prueba) |
| Código R de la diferencia de proporciones | Autorización del autor y entorno con R (no ejecutado hasta ahora) |
| Licencia de redistribución de los datos ESS | Decisión del autor sobre alojar o no la copia (véase `docs/ess11_procedencia_licencia.md`) |
