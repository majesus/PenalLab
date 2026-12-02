# PenalLab 2.0 — trazabilidad y criterios académicos

Fecha de recuperación: 2 de diciembre de 2026. Preserva los conjuntos de 1.0 y añade 20 explotaciones de fuentes públicas. Los CSV procesados son resultados reproducibles, no datos originales; las transcripciones se identifican explícitamente.

## 1. Fuentes ampliadas

**España.** Interior, tabla 4-1-14: 2020–2025, 34 categorías por año (26 ciudadanos UE sin España, siete nacionalidades adicionales y residual Otra). 2021 y 2025 se extraen de XLSX; 2020, 2022, 2023 y 2024 se transcriben de los PDF oficiales. Se verifica la igualdad hombres + mujeres = total por fila y el total anual de extranjeros frente a la serie primaria. Reino Unido se conserva como categoría individual aunque el anuario 2020 lo incluyera en subtotal UE. El residual Otra cambia de composición y tamaño; el corte 2022 presenta una composición peculiar publicada y debe examinarse antes de atribuir cambios sustantivos a las series.

**Demografía.** Censo INE 2026, tabla de principales nacionalidades (20) a 1/1/2025 y 1/1/2026; complementado con Eurostat migr_pop1ctz España 2012–2025. En `es_residentes_ampliado` se empareja exclusivamente la misma ciudadanía y el 1 de enero siguiente al stock. En 2025 hay denominadores censales para diez de las 33 nacionalidades específicas listadas en el anuario; histórico, 21 de 33 por corte. Las demás quedan ausentes, no se extrapolan. La tabla `es_censo_stock` compara totales, nacionales y extranjeros con el censo de ambos cortes.

**INE, delitos.** Tabla 49050 del Anuario 2026, API INE, y 25998, 2013–2025. La API entrega series de infracciones penales registradas asociadas a condenas firmes, no casos denunciados ni personas únicas. Las infracciones pueden referirse a hechos anteriores al año de registro. Para el cruce categórico se seleccionan 13 grupos principales disjuntos cuya suma coincide con la serie total de cada año, y seis agrupaciones de nacionalidad (España, resto de Europa, África, América, Asia y Oceanía). Para armonizar el Brexit se suman los dos grupos europeos vigentes en cada periodo, antes y después de 2020, conservando el JSON original. No se adjudica nacionalidad concreta dentro de un continente. La tabla detallada conserva padres e hijos: no sumar ni usar como una tabla de contingencia. El total 2025, 461.224, coincide con la nota oficial. La reforma penal de 2015 obliga a interpretar con cautela comparaciones pre/post.

**Aviso INE.** Al consultar la operación se detectaron advertencias explícitas de revisión por error en 25698, 26024 y 28857, entre otras. No se integraron esas tablas. Los datos de 49050 y 25998 se comprobaron contra totales y se documentan sus identificadores. No se presupone que una comprobación aritmética garantice exactitud de todas las celdas; comprobar la revisión de la fuente antes de publicar. Las personas condenadas adultas se incorporan exclusivamente desde la serie resumida de la nota de prensa de 2025 (2021–2025).

**Fiscalía.** La Memoria 2026 reproduce datos SGIP. Se incorporó su cuadro de extranjeros 2014–2025 como auditoría, no como serie primaria intercambiable. En 2018, 2020 y 2025 hay diferencias con el Anuario; en particular, la propia memoria da 62.398 en texto y 62.938 en la tabla de extranjeros para 2025. Se conservan ambas cifras y sus diferencias. No se promedian.

**Madrid.** Archivo CSV de la Comunidad de Madrid, diciembre de 2007–2025. Nacionalidad española/extranjera, y hombres/mujeres extranjeros por centro y total regional. No nacionalidad específica. Los guiones se conservan como ausentes. Se valida igualdad de recuentos cuando todos los componentes son conocidos. El centro de reclusión no es el lugar de residencia.

**Inglaterra y Gales.** MoJ / HMPPS, ODS Prison population as at 30 September 2026. Tabla 1.Q.12 nacionalidad × sexo (172 categorías publicadas, incluido British y no registrada); 1.Q.9 ciudadanía agrupada × situación procesal por trimestre; 1.Q.1 sexo × edad × situación, mensual; 1.Q.3–5 sexo × edad × delito, separados por condición procesal. En el cruce se excluyen totales marginales y se comprueba total de 87.712 a 30/09/2026. No mezclar Inglaterra y Gales con Reino Unido completo.

**Francia.** Se han descargado seis libros XLSX mensuales de 2026 (febrero, mayo, julio, agosto, octubre, noviembre), cada uno con una ventana histórica de dos años. Tablas 2 y 4; se usa la última publicación válida disponible para cada corte, sin sumar versiones. Serie de 34 meses, febrero de 2024 a noviembre de 2026. Detenidos físicamente y bajo écrou se mantienen separados; los no detenidos corresponden al total DDSE + PENH. Último corte 91.511 detenidos y 109.247 bajo écrou. Se conserva el resto de hojas en los originales, no todas normalizadas. El libro anual PPSMJ completo no pudo recuperarse íntegro, se mantienen tablas 19 y 20 de la edición primera.

**Eurostat justicia penal.** Se añadieron crim_just_ctz, crim_just_sex y crim_just_age, unidad NR. Son personas clasificadas por fase procesal (investigadas, procesadas, condenadas) y una dimensión demográfica, no un registro conjunto de todas estas características. Conservar fase y país; no sumar etapas. Se preservan las marcas originales cuando existen en la respuesta.

## 2. Control de calidad y análisis

La aplicación distingue personas, infracciones y stock a fecha de corte. El cruce solo se habilita cuando la fuente publica una matriz de frecuencias conjuntas disjuntas y completa. Se rechazan periodos múltiples, duplicados y celdas ausentes. Los recuentos absolutos y los porcentajes condicionados por fila/columna se muestran por separado.

V de Cramér, V corregida (Bergsma, 2013) y χ² son descriptivos. Desde la auditoría de diciembre de 2026 no se ofrece p-valor en ningún módulo: son poblaciones administrativas completas, sin modelo de muestreo, y en las infracciones del INE existe además dependencia entre infracciones de una misma persona. Con frecuencias esperadas pequeñas (Cochran) χ² y V son inestables. Las regresiones son simples, descriptivas y sin p ingenuo: no ajustan autocorrelación, variables de confusión, series repetidas ni estructura multinivel.

El stock / población residente es una razón de magnitudes entre universos que no coinciden necesariamente: algunas personas en prisión pueden no residir habitualmente en el país; tampoco ajusta edad, sexo, duración de penas, disposiciones legales o situación socioeconómica. No estima la probabilidad individual de delinquir o ser encarcelado. La nacionalidad no es origen étnico ni país de nacimiento.

Fechas mensuales: `mes_indice = año * 12 + mes - 1`. La interfaz muestra año–mes; la pendiente temporal es el cambio por mes, también para cortes trimestrales. En R, recuperar año y mes: `anio <- mes_indice %/% 12; mes <- mes_indice %% 12 + 1`.

## 3. Pendientes

| Fuente / objetivo | Estado |
|---|---|
| Anuarios históricos 2012–2019 con nacionalidad específica | No recuperados/validados; se ha completado 2020–2025 |
| Anuario 2022/2023 XLSX | No recuperados íntegros; tablas de nacionalidad plenamente transcritas y validadas desde PDF |
| INE 25698 personas condenadas sexo × nacionalidad × número delitos, 26024 provincia × delito y nacionalidad, 28857 condenados delitos sexuales sexo × edad × nacionalidad | Avisos oficiales de revisión; no incorporados |
| INE Censo completo por país × edad × sexo | Respuesta masiva incompleta, se conservan solo datos demográficos comprobados |
| Francia PPSMJ 1980–2026 Excel íntegro | Descarga incompleta; solo tablas 19/20 transcritas y libros mensuales recuperados |
| World Prison Brief | No integrado: diferentes fechas de referencia y fuente compilada; se recomienda como contexto |
| Otras fuentes nacionales de Alemania, Italia y Países Bajos | Comparación armonizada disponible en Eurostat; fuentes independientes sin integrar individualmente |
| Escocia e Irlanda del Norte | No están en archivo MoJ Inglaterra y Gales. Eurostat cubre jurisdicciones con sus periodos |
| Microdatos/nacionalidad específica × delito × edad × sexo de presos | No se publica como tabla conjunta en las fuentes aquí recuperadas. Requiere solicitud de datos agregados |

## 4. Verificación

Pruebas de integridad de 37 CSV, cobertura y sumas de tablas conjuntas, coincidencias de totales nacionales y pruebas unitarias de media, cuartiles, regresión y chi-cuadrado. Se verificaron controles del navegador con un DOM simulado: selección de todos los datasets, transposición del cruce, porcentajes y períodos mensuales. No equivale a certificar toda la estadística oficial ni a una auditoría de inferencia.

Consulta inventario_fuentes.csv para identificadores, enlaces, tamaño y SHA-256 de cada original/transcripción.
