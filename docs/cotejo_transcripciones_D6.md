# Cotejo de las transcripciones con los documentos fuente (D6), 3 de diciembre de 2026

Documentos aportados por el autor en su equipo (carpeta `PenalLab` de OneDrive) y leídos en modo solo lectura. Se comparan las transcripciones de `data/raw/` con el documento fuente. Alcance: **parcial** (7 de 9 transcripciones; faltan Anuario 2020 y Memoria de la Fiscalía 2026).

| Transcripción | Fuente cotejada | Resultado |
|---|---|---|
| `expanded/es_nacionalidad_pdf_2020_2022_2023.csv`, año 2022 (34 filas) | Anuario Estadístico del Interior 2022, tabla 4-1-14 (PDF, págs. 326–327, y su Excel; ambos coinciden) | **Coincide** en hombres, mujeres y total de las 34 nacionalidades. Los totales (15.736; 1.022; 16.758) y el subtotal de la UE (2.341; 167; 2.508) cuadran con la suma de las filas |
| Ídem, año 2023 (34 filas) | Anuario 2023, hoja «TABLA 4-1-14» del Excel oficial (no se dispuso del PDF de ese año) | **Coincide**. Totales 16.693; 1.000; 17.693 y subtotal UE 2.757; 198; 2.955 cuadran |
| `expanded/ine_condenados_nota2025.csv` (5 filas, 2021–2025) | Nota de prensa del INE «Estadística de la Población Condenada, año 2025» (14 de julio de 2026), pág. 1, serie 2021–2025 (PDF con texto y captura de pantalla) | **Coincide** en total, hombres y mujeres de los cinco años |
| `espana_nacionalidad_2024.csv` (34 filas) | Anuario Estadístico del Interior 2024, tabla 4-1-14 (PDF, pág. 399) | **Coincide** en hombres y mujeres de las 34 nacionalidades. Los totales (18.213; 1.126; 19.339) y el subtotal de la UE (3.031; 232; 3.263) cuadran con la suma de las filas |
| `francia_detenidos_tabla19.csv` (12 filas) | Ministère de la Justice, `series_statistiques_ppsmj.pdf` (marzo de 2026), tabla 19, pág. 29 | **Coincide** en nacionales, extranjeros y total de 2015–2026; nacionales + extranjeros = total en todas las filas. Nota de la fuente: los datos de 2015 son una retropolación reconstruida desde Genesis |
| `francia_ecroues_tabla20.csv` (9 filas) | Ídem, tabla 20, pág. 30 | **Coincide** en 2006, 2016 y 2026. Las filas suman los totales de la fuente (8.597; 14.840; 22.765). La fuente da 0 para Europa en 2006 (no disponible), por lo que ese año no es comparable en Europa |
| `expanded/ine_censo_2026_nacionalidades.csv` (20 filas) | Nota de prensa del INE «Censo Anual de Población. Primeros resultados 2026» (24-11-2026), pág. 3 | **Coincide** en las 20 nacionalidades, años 2025 y 2026 |

## Pendiente por falta del documento fuente

| Transcripción | Filas | Documento que falta |
|---|---|---|
| `expanded/es_nacionalidad_pdf_2020_2022_2023.csv`, año 2020 | 34 | Anuario Estadístico del Interior 2020 |
| `expanded/fiscalia_memoria2026_extranjeros.csv` | 12 | Memoria de la Fiscalía 2026, capítulo III, apartado 15.3 |

## Observaciones

- El PDF del censo del INE utilizado fue guardado de nuevo tras su descarga (no es el original byte a byte); el cotejo de sus 20 filas debe repetirse con el original descargado de nuevo. El Anuario 2024 y `series_statistiques_ppsmj.pdf` conservan su tamaño y número de páginas originales.

- La tabla 4-1-14 del Anuario recoge solo la población reclusa **extranjera** (sin fila de España). El total general por sexo está en la tabla 4-1-15 (2022: 51.780 hombres, 3.971 mujeres y 55.751 en total). Es coherente con el uso de PenalLab, que trata esta tabla como extranjeros por nacionalidad.
- La nota del INE de 2025 también incluye la serie de menores condenados y los delitos contra la libertad sexual; PenalLab no usa esas cifras.
- Se cotejaron 148 filas de 7 transcripciones, sin ninguna discrepancia.
- Tablas 19 y 20 de Francia: la 19 cuenta personas detenidas (*détenues*) y la 20 personas bajo *écrou*; en 2026 las extranjeras son 21.269 y 22.765 respectivamente, y no deben mezclarse. Es una verificación de lo transcrito frente al documento, no del documento frente a la realidad.
