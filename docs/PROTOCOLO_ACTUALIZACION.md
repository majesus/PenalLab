# Protocolo de actualización de PenalLab

**Regla operativa: un lote pequeño, con fecha de corte y fuentes verificadas, por pull request.** Actualizar datos, corregir el motor y cambiar una definición son tareas distintas. No refrescar todas las fuentes por calendario ni publicar solo porque una descarga funciona.

## 1. Antes de descargar

- Anotar el commit y la dirección que está sirviendo Pages. Trabajar en una copia limpia, en una rama desde `main`, nunca sobre la edición publicada ni sobre una copia antigua.
- Abrir una ficha de lote con el objetivo (fuente, tablas y cortes), los conjuntos derivados que se esperan modificar y una o dos cifras de cotejo oficiales.
- Leer el aviso de revisión y el diccionario de la fuente. Confirmar **unidad, universo, definición, fecha de corte y alcance geográfico**. No usar la fecha de publicación como fecha de observación.
- Descargar primero fuera de `data/raw`. Conservar originales y ediciones anteriores según su licencia. No guardar ficheros `.bak`, temporales ni copias privadas dentro de `data/raw`. Verificar respuesta completa y formato, no solo el código HTTP. No incorporar un lote parcial: si falla una pieza que debe corresponder al mismo corte, conservar la edición anterior.
- Si no se conoce la fecha de recuperación de un archivo heredado, dejarla como «no documentada». Una fecha de reconstrucción no es una fecha de descarga.

### Ficha de lote (una fila por original y edición)

```text
id_fuente, url_oficial_y_consulta, ruta_snapshot, fecha_recuperacion_UTC,
fecha_publicacion, fecha_corte_o_periodo, edicion_revision, bytes, sha256,
tabla_hoja_pagina, clave_primaria, unidad, universo, codigo_territorio,
tratamiento_ausentes_y_flags, licencia, script_y_commit, conjuntos_derivados,
cambios_esperados, cifras_ancla, verificacion, responsable, estado
```

Para una transcripción, identificar PDF, tabla, página, criterios y evidencia del doble cotejo. Para una variable derivada, identificar numerador, denominador y sus cortes en la ficha; si hay fuentes alternativas por fila, registrar cuál se aplicó. El [inventario existente](inventario_fuentes.csv) sirve como referencia de la edición archivada, no como prueba de descarga reciente.

## 2. Qué revisar según la fuente

| Fuente | Original y paso de preparación | Comprobación antes de aceptar |
|---|---|---|
| Eurostat penitenciaria, justicia y demografía | JSON-stat en `data/raw`, consultas exactas consignadas en [fichas](FICHAS_FUENTES.md) e [inventario](inventario_fuentes.csv). [Metadatos crim](https://ec.europa.eu/eurostat/cache/metadata/en/crim_sims.htm). | Comparar dimensiones, códigos, unidades, flags y revisiones históricas. Mantener el cruce país × periodo; si un stock se divide por residentes de referencia, conservar ambos cortes y el aviso de universos no emparejados. Justicia: los recuentos por fase no constituyen una cohorte. |
| España, Interior | XLSX del Anuario y PDF de la tabla 4-1-14 cuando proceda; `build_data.py` y `expanded_data.py`. | El constructor actual abre el XLSX de 2025 y fija cortes, hojas y anclas. Añadir la nueva edición explícitamente; cotejar España total frente a administraciones y no sumar con sus componentes. Mantener «Otra» como residual de su edición. |
| INE judicial y Censo | [49050](https://www.ine.es/jaxiT3/Tabla.htm?t=49050), [25998](https://www.ine.es/jaxiT3/Tabla.htm?t=25998), tabulaciones/capturas censales y nota cuando corresponda. | Revisar 49050 y 25998 conjuntamente si cambia el mismo corte, pero no cruzar sus marginales. Distinguir infracciones inscritas de personas condenadas. Documentar proporciones o totales, numeradores, fecha de referencia y fuente del denominador censal; la tabla de 20 nacionalidades no es un total. |
| Francia | Series anuales y XLSX mensuales en `data/raw/expanded`; tablas de détenus y écroués por separado. | Comparar por fecha efectiva (no carpeta de publicación). Si un XLSX nuevo repite un mes, informar qué persiste y qué se revisa. No rellenar meses ausentes ni mezclar détention física y registro écrou. |
| Inglaterra y Gales | ODS de población de prisiones; revisar las hojas `Tab_1_Q_*` que usa `expanded_data.py`. | Anotar el día exacto del stock y los subtotales excluidos; el trimestre en el título de la publicación no tiene por qué ser el del stock. No rotular como Reino Unido completo. |
| Madrid y Fiscalía | Original publicado o transcripción archivada, según las fichas. | Madrid: detectar duplicados de (año, centro, concepto) antes de pivotar. Fiscalía: registrar discrepancias frente a Interior sin corregirlas ni promediarlas, con tabla/página. |
| ESS | DOI y edición exactos, archivo y codebook oficiales, receta de recodificación y derivado en `data/ess_europa`. [Edición 4.2](https://doi.org/10.21338/ess11e04_2). | Verificar licencia y custodia, claves (país, idno), variables, códigos perdidos, pesos, estratos y PSU. Cotejar CSV derivado contra original por clave. `build_ess_europa.py` **solo empaqueta** el CSV derivado; no rehace la recodificación desde el ZIP oficial. No usar el ESS docente histórico como dato integrado oficial. |

**Precaución con el descargador:** el `--refresh-eurostat` actual no cubre `crim_just_*` ni `migr_pop1ctz_es_extended`, sustituye ficheros de uno en uno y deja `.bak` que el inventario rechaza. No usarlo como rutina de publicación. Para el próximo lote, descargar solo los originales que correspondan, verificarlos en preparación y sustituirlos juntos en la rama. El script de inventario actual escribe una fecha fija y no inventaría el ESS activo; mantener la fecha y huella reales en la ficha de lote hasta corregirlo.

## 3. Reconstruir y validar sin depender de APIs

Ejecutar desde la raíz de la copia de trabajo, con Python y Node disponibles. Registrar versiones y guardar la salida en el PR. La aplicación sigue funcionando sin Python ni R para el visitante.

```sh
python -m pip install -r scripts/requirements.txt
python -m pip install numpy scipy pandas statsmodels
python scripts/build_data.py
python scripts/build_ess_europa.py
python tests/validate_data.py
node tests/stats.test.js
python tests/strat_crosscheck.py
python tests/ess_crosscheck.py
git diff --check
```

`build_data.py` llama a `expanded_data.py`; no ejecutarlo por separado. Repetir la reconstrucción en una copia limpia del commit candidato: **ningún cambio en los archivos generados ya versionados**. Las pruebas actuales son necesarias pero no suficientes: no cotejan todos los contenidos administrativos entre CSV, JSON y JS, ni verifican por sí solas que exista un universo válido para cada estimando.

### Puertas de aceptación

1. **Datos.** Comparar por la clave declarada, no por el orden de filas: altas, bajas, correcciones por celda, ausentes, flags, cortes y cambios de significado. No aceptar claves repetidas, categorías inesperadas, pérdidas sin explicación, desajustes de muestra ni incompatibilidad entre fuentes. Un cero observado no equivale a un dato ausente. Comparar exactamente claves y categorías, y declarar tolerancia numérica si hay redondeo de construcción. No actualizar una constante de prueba para hacerla pasar: mover un total histórico al corte fechado que lo produjo y añadir el nuevo corte como otra ancla.
2. **Tablas servidas.** Verificar paridad por clave y valor del CSV, `catalog.json` y el JS que carga el navegador; documentar las precisiones del ESS. Cotejar al menos una celda normal, una ausente o suprimida y un total histórico por conjunto tocado, directamente con la fuente archivada. Para transcripciones nuevas, doble cotejo.
3. **Motor y estimando.** Registrar un caso válido y otro que deba bloquearse. Por ejemplo, tabla conjunta publicada frente a marginales, un campo ausente frente a cero o ESS con varianza no estimable. Comparar algoritmos con SciPy/statsmodels o R según el método; para diseño ESS, contrastar con `R survey` e incluir subpoblaciones. Pasar una fórmula no acredita que sus entradas sean una cohorte.
4. **Salida.** Abrir Chromium con el candidato y contrastar el mismo resultado en tabla, titular, SVG, PNG, CSV y código generado cuando aplique. Comprobar cifra, selección, unidad, corte, fuente, denominador y advertencias que cambian la interpretación. Un caso por familia tocada más los casos de seguridad metodológica de la [auditoría](AUDITORIA_METODOLOGICA_2026-12-10.md).
5. **Publicación.** Otro revisor comprueba el diff y los casos. Un PR por lote, sin mezclas con rediseños. No fusionar si un bloqueo sigue sin aclarar. Después, verificar Pages en sesión limpia y comprobar que el archivo servido corresponde al commit aprobado. Si el despliegue no coincide, no anunciar que está publicado.

## 4. Reversión y mejora gradual

- Antes de fusionar, apuntar el commit publicado de referencia. Si hay una regresión, revertir el PR del lote con un commit normal, sin reescribir `main`; volver a verificar Pages y un caso de referencia. Mantener un registro de qué edición queda vigente y por qué.
- **Primera automatización:** ejecutar builds, paridad de archivos, pruebas de motor y uno o dos casos de navegador en PR. Después condicionar Pages a esos resultados. El [flujo de mediaESS](https://github.com/majesus/mediaESS/blob/2f2eefe6e8052cee8130d85d826e1981e28354d1/.github/workflows/pages.yml) es un precedente de puertas separadas para motor, R exportado, Chromium y publicación, no un sustituto de los controles de fuentes de PenalLab.
- **Fuera de alcance de una actualización rutinaria:** instalar fuentes sin verificar, decidir automáticamente cómo recodificar, cambiar simultáneamente el motor o introducir notificaciones de datos nuevos sin revisar. Avisar de un posible corte nuevo y publicar una versión aprobada son operaciones distintas.
