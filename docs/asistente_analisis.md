# Asistente y fases judiciales

El **Asistente (01)** ofrece preguntas preconfiguradas. Cada pregunta fija tabla, periodo y filtros; se pueden modificar después. Los gráficos incorporan fuente, cobertura, método, lectura y cautela en el SVG y el PNG. La tabla y «Exportar selección» contienen las filas seleccionadas, no solo las visibles en el gráfico.

## Fases judiciales (08)

La pregunta «¿Cuántas personas sospechosas y condenadas registra cada país?» y la pestaña **Fases judiciales** muestran los mismos recuentos de [Eurostat, `crim_just_ctz`](https://ec.europa.eu/eurostat/databrowser/view/crim_just_ctz/default/table?lang=en). Las cuatro columnas cruzan fase (sospechosos o condenados) y ciudadanía (del país declarante o extranjera). Se seleccionan países y años; no se suman fases, países, años ni ciudadanías. Los totales y otras fases de la fuente no entran en este módulo: se conservan en el conjunto original.

- La clave de cada recuento es país × año × fase × ciudadanía. Un dato disponible se conserva aunque falte otra columna o haya más condenados que sospechosos. «—» significa que no hay un recuento disponible; un cero publicado se muestra como 0. No se imputan ceros ni se promedian celdas duplicadas.
- El gráfico muestra hasta 32 combinaciones país–año, con los años más recientes primero y códigos de país en orden dentro de cada año. Si hay más, la nota indica el límite; la tabla de datos y el CSV mantienen toda la selección en formato largo, con las marcas de Eurostat. El código R y Python lista esos mismos datos sin transformarlos en probabilidades.
- **No es una cohorte.** [Eurostat, metadatos de criminalidad y justicia penal, §18.4](https://ec.europa.eu/eurostat/cache/metadata/en/crim_sims.htm#s.18.4), advierte que no se puede seguir a las personas entre las fases con los totales del año. Además, las definiciones, la cobertura y las reglas de recuento pueden variar entre países. No se calculan cocientes entre fases, restas de supuestos «no condenados», intervalos ni contrastes. No se altera ningún dato de origen.

## Comprobaciones

`node tests/judicial.test.js` contrasta el corte archivado de 2024, incluido Dinamarca (condenados por encima de sospechosos) y Bélgica (solo sospechosos). Incluye ceros, marcas y datos no válidos sintéticos.

El historial de Git conserva el antiguo módulo con Mantel–Haenszel, retirado para este análisis y para los cocientes de stock penitenciario frente a población residente. El contraste interno del motor estadístico con statsmodels (`python tests/strat_crosscheck.py`) conserva solo tablas 2×2 con datos sintéticos; no valida un estimando en los agregados oficiales. Los cruces cuya tabla conjunta publica la fuente siguen en su módulo propio.
