# Metadatos de Eurostat sobre población reclusa

Fuente: ficha de metadatos de referencia «Crime and criminal justice (crim)», Single Integrated Metadata Structure (SIMS), compilada por la Comisión Europea (Eurostat). Certificada y publicada el **29 de abril de 2026**. El autor aportó el PDF; la lectura de este documento se hizo sobre ese archivo (no se pudo acceder a la web desde el entorno de auditoría).

## Qué confirma

| Aspecto | Contenido de la ficha | Efecto en PenalLab |
|---|---|---|
| Fecha de referencia de las cifras penitenciarias | 31 de diciembre, salvo Dinamarca (1 de septiembre), Alemania (30 de noviembre y 31 de marzo), Eslovenia (31 de enero), Suecia (1 de octubre), Noruega (1 de enero) y Suiza (31 de enero del año siguiente). | Se añade a las notas de `eu_panel` y de las tablas `crim_pris_*`. Al comparar países, esos desfases de hasta once meses pueden afectar a la comparabilidad. |
| Periodo de referencia de los delitos y de las personas procesadas | Año natural. Personal de la justicia: 31 de diciembre. | Nota en `crim_just_*`. |
| «Persons held» | Número de personas recluidas en prisiones, centros penales o correccionales en un día determinado; **excluye** a los no criminales retenidos por motivos administrativos (por ejemplo, la comprobación de su situación migratoria o de extranjeros sin derecho a permanecer). | Nota de comparabilidad: las cifras no incluyen detención migratoria. |
| Representatividad | Los recuentos corresponden a un solo día y pueden no representar la media del año, sobre todo con indultos. Factores: casos juzgados, proporción de condenas de prisión, duración, población en prisión provisional, fecha de la encuesta. | Nota en las mismas tablas. |
| Porcentaje de no condenados (`crim_pris_tri`) | Personas con estatus preventivo dividido entre la suma de preventivas y con sentencia. | **Coincide exactamente** con la corrección C1 de la primera ronda de la auditoría. |
| Error muestral | No aplicable: son registros administrativos. | Consistente con la decisión D1 (sin p en datos agregados). |

## Qué no resuelve

- La ficha **no trae comentarios por país** sobre la población reclusa; los comentarios por país que contiene se refieren al personal penitenciario, a delitos concretos y a personas condenadas. Las desviaciones de definición en las tablas de personas recluidas, si las hay, no constan aquí.
- No indica qué países de `eu_panel` aplican cada fecha distinta de 31 de diciembre más allá de la lista anterior.
- No sustituye el cotejo de las transcripciones con los PDF españoles y franceses (D6).

## Estado de D3

Resuelta en lo esencial: las fechas de referencia y la definición de «personas recluidas» están documentadas y avisadas en la aplicación. Queda como limitación declarada que no consta ninguna desviación de definición por país para las tablas de población reclusa.
