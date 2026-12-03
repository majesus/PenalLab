# Cotejo de las transcripciones con los documentos fuente (D6), 3 de diciembre de 2026

Documentos aportados por el autor en su equipo (carpeta `PenalLab` de OneDrive) y leídos en modo solo lectura. Se comparan las transcripciones de `data/raw/` con el documento fuente. Alcance: **parcial**.

| Transcripción | Fuente cotejada | Resultado |
|---|---|---|
| `expanded/es_nacionalidad_pdf_2020_2022_2023.csv`, año 2022 (34 filas) | Anuario Estadístico del Interior 2022, tabla 4-1-14 (PDF, págs. 326–327, y su Excel; ambos coinciden) | **Coincide** en hombres, mujeres y total de las 34 nacionalidades. Los totales (15.736; 1.022; 16.758) y el subtotal de la UE (2.341; 167; 2.508) cuadran con la suma de las filas |
| Ídem, año 2023 (34 filas) | Anuario 2023, hoja «TABLA 4-1-14» del Excel oficial (no se dispuso del PDF de ese año) | **Coincide**. Totales 16.693; 1.000; 17.693 y subtotal UE 2.757; 198; 2.955 cuadran |
| `expanded/ine_condenados_nota2025.csv` (5 filas, 2021–2025) | Nota de prensa del INE «Estadística de la Población Condenada, año 2025» (14 de julio de 2026), pág. 1, serie 2021–2025 (PDF con texto y captura de pantalla) | **Coincide** en total, hombres y mujeres de los cinco años |

## Pendiente por falta del documento fuente

| Transcripción | Filas | Documento que falta |
|---|---|---|
| `expanded/es_nacionalidad_pdf_2020_2022_2023.csv`, año 2020 | 34 | Anuario Estadístico del Interior 2020 |
| `espana_nacionalidad_2024.csv` | 34 | Anuario Estadístico del Interior 2024 |
| `francia_detenidos_tabla19.csv` y `francia_ecroues_tabla20.csv` | 12 y 9 | `series_statistiques_ppsmj.pdf` (Ministère de la Justice, edición de marzo de 2026), págs. 29 y 30. Se dispuso de dos CSV franceses distintos, que no sirven para citar esas tablas |
| `expanded/fiscalia_memoria2026_extranjeros.csv` | 12 | Memoria de la Fiscalía 2026, capítulo III, apartado 15.3 |
| `expanded/ine_censo_2026_nacionalidades.csv` | 20 | Nota de prensa del INE «Censo 2026» |

## Observaciones

- La tabla 4-1-14 del Anuario recoge solo la población reclusa **extranjera** (sin fila de España). El total general por sexo está en la tabla 4-1-15 (2022: 51.780 hombres, 3.971 mujeres y 55.751 en total). Es coherente con el uso de PenalLab, que trata esta tabla como extranjeros por nacionalidad.
- La nota del INE de 2025 también incluye la serie de menores condenados y los delitos contra la libertad sexual; PenalLab no usa esas cifras.
- Se cotejaron 73 filas de 7 transcripciones (unas 190 filas en total), sin ninguna discrepancia. Es una verificación de lo transcrito frente al documento, no del documento frente a la realidad.
