# Cotejo del subconjunto ESS con el archivo oficial (3 de diciembre de 2026)

## Alcance y método

Archivo oficial usado: **ESS11 Multilevel Data, edición 1.2** (`ESS11MD_e01_2.zip`, DOI 10.21338/ess11md_e01_2), en el equipo del autor. Contiene los microdatos individuales de la ronda 11 para todos los países (46.162 casos) más variables de contexto. En el CSV, las filas de España (`cntry = "ES"`) llevan `edition = 3.0`, `proddate = 02.06.2025` y `essround = 11`; es decir, los datos individuales proceden de la **edición 3.0** del archivo integrado. Hoy el portal del ESS publica la edición 4.1.

Se leyó el CSV por trozos, sin descomprimirlo, y se compararon las distribuciones de España con las del subconjunto de PenalLab. **No hay identificador común** (el `id` del subconjunto es un número de fila), de modo que la comparación es por **distribuciones marginales exactas**, no fila a fila. Es una comprobación fuerte (coinciden cientos de recuentos), pero no prueba identidad de cada registro ni de las combinaciones entre variables.

## Resultado

| Comprobación | Resultado |
|---|---|
| Número de casos de España | 1.844 en ambos |
| `sexo` (gndr), `edad` (agea), `edad_t` (16–29: 335; 30–44: 383; 45–59: 501; 60–74: 416; 75+: 200; 9 sin dato) | Coinciden |
| `estudios` (eisced): Básicos = ES-ISCED I–II (834); Medios = IIIb, IIIa y IV (519); Superiores = V1 y V2 (485); 6 sin dato | Coinciden |
| `ingresos` (hinctnta): Bajos = deciles 1–3 (439); Medios = 4–7 (709); Altos = 8–10 (399); 297 sin dato | Coinciden. La etiqueta «deciles» designa la variable de origen; la agrupación en tres niveles está documentada y es coherente |
| `habitat` (domicil): Gran ciudad = ciudad grande y afueras (531); Ciudad o pueblo = pueblo o ciudad pequeña (515); Rural = pueblo del campo y finca (795) | Coinciden |
| `laboral` (mnactic): Trabaja 942; Estudia 183; Desempleo = buscando o no buscando empleo (138); Jubilación 371; Tareas del hogar = categoría 8 (153) | Coinciden. **Decisión de recodificación no obvia:** los 47 casos de «enfermedad o discapacidad permanente» y los 7 de «otra actividad» pasan a dato ausente (57 vacíos con 3 perdidos) |
| `fuma` (cgtsmok): Sí = fuma a diario o sin ser a diario (408); No = exfumador, probó pocas veces o nunca (1.435) | Coinciden. El «No» incluye a los exfumadores |
| `netdia` (netusoft): Sí = todos los días (1.369); No = el resto (475) | Coinciden |
| Ítems de valores humanos `i_*` (invertidos, 1 = nada parecido, 6 = muy parecido) | Cada uno de los nueve coincide con el original invertido, incluidos los vacíos |
| `polintr` y `health` (invertidas) | Coinciden |
| `wrclmch`, `sclmeet`, `dosprt` | Coinciden. `wrclmch = 6` («Not applicable») se trata como perdido (22 casos) |
| `likrisk` | Distribución idéntica; escala 0–6 confirmada por el codebook |
| Numéricas (`ppltrst`, `lrscale`, `stflife`, `happy`, `rlgdgr`, `ccrdprs`, `imwbcnt`, `nwspol`, `netustm`) | n válido, mínimo, máximo y media idénticos |

## Hallazgos

1. **Nombres de origen en el diccionario.** El archivo oficial nombra los ítems de valores humanos con sufijo «a» (`impfuna`, `ipadvnta`, `impdiffa`, `ipcrtiva`, `impenva`, `imptrada`, `impsafea`, `impricha`, `ipsucesa`). El diccionario del subconjunto los cita sin sufijo y, en el caso de `i_adv`, como `impadv`, **que no existe** (es `ipadvnta`). Es un error de documentación del diccionario, no de los datos. El archivo `data/raw/ess/ess11_es_diccionario.*` es copia fiel del original de `mediaESS` y no se modifica; la correspondencia correcta se deja aquí.
2. **Pesos.** El archivo oficial trae `dweight`, `pspwght`, `pweight` (constante) y `anweight`, sin vacíos. El subconjunto no los incluye. Por eso los p de PenalLab asumen muestreo aleatorio simple. Incorporar `pspwght` sería una mejora posible; requeriría decidir cómo ponderar cada prueba.
3. **Edición.** Los datos corresponden a la edición 3.0 (producida el 2 de junio de 2025), no a la 4.1 vigente. Para citar la fuente exacta: ESS11 Multilevel Data, edición 1.2 (DOI 10.21338/ess11md_e01_2), cuya parte individual es la edición 3.0 del archivo integrado.

## Construcción de los índices `v_*` (3 de diciembre de 2026)

Con los 21 ítems PVQ del archivo oficial (nombres con sufijo «a», p. ej. `ipudrsta`, `ipgdtima`), excluyendo los códigos 66, 77, 88 y 99, invirtiendo con `7 − x` y promediando los ítems válidos de cada dimensión (agrupación de Schwartz, 2003), se calcularon las cuatro dimensiones para España (n = 1.844; 1.836 con algún ítem válido). Las medias coinciden con las del subconjunto:

| Índice | Subconjunto (media; n) | Archivo oficial, media bruta 1–6 |
|---|---|---|
| `v_ape` | 4,100 (1.836) | 4,100 con el hedonismo dentro de apertura al cambio (4,110 si no lo está) |
| `v_pro` | 3,136 (1.834) | 3,135 con el hedonismo fuera de autopromoción (3,451 si está) |
| `v_con` | 4,497 (1.836) | 4,497 |
| `v_tra` | 5,168 (1.836) | 5,168 |

Conclusión: `v_*` son medias brutas (no centradas, MRAT) en escala 1–6 (6 = se parece mucho a la persona), con el hedonismo en **apertura al cambio**. El cotejo registro a registro lo confirma (apartado siguiente).

## Cotejo registro a registro (3 de diciembre de 2026)

Se compararon las 1.844 filas del subconjunto con las 1.844 de España (`cntry = ES`) de `ESS11MD_e01_2.csv` (archivo oficial, idéntico byte a byte al contenido del ZIP original).

- **`id` no es `idno`.** `id` es la posición (1–1.844) de la fila dentro de España, ordenada por `idno` (50017–86478).
- **Recodificaciones del subconjunto:** `polintr` = 5 − oficial (4 = mucho interés), `health` = 6 − oficial (5 = muy buena), y los códigos de no respuesta del oficial pasan a vacío (ppltrst, lrscale, rlgdgr, stflife y happy: 77 y 88; polintr y health: 7; likrisk: 8; nwspol: 7777; netustm: 6666, 7777 y 8888; agea: 999; wrclmch: 6 y 8; ccrdprs: 66, 77 y 88; imwbcnt y dosprt: 77 y 88). Lo declara el diccionario («invertida»).
- **Emparejamiento.** Tras aplicar esas recodificaciones, las 12 claves (`edad`, ppltrst, polintr, lrscale, rlgdgr, stflife, happy, likrisk, sclmeet, health, nwspol, netustm) coinciden en **1.844 de 1.844 filas en el mismo orden**: 1.844 parejas únicas, 0 ambiguas y 0 sin pareja.
- **Índices.** Reconstruidos con los 21 ítems PVQ (códigos 66, 77, 88 y 99 excluidos, inversión 7 − x, media de ítems válidos). La variante (a), hedonismo en apertura al cambio, media bruta 1–6, reproduce los cuatro índices: coinciden todas las filas con valor al redondear a dos decimales (diferencia máxima 0,0033, debida al redondeo del subconjunto; r ≥ 0,999994). Las variantes con hedonismo en autopromoción o excluido no reproducen `v_ape` (diferencia media 0,26) y la (b) tampoco `v_pro`. Con centrado MRAT no coincide ninguna (diferencia media de 3,97 a 4,29).
- **Valores vacíos.** `v_ape`, `v_con` y `v_tra` tienen 8 vacíos en ambos (personas sin ningún ítem válido). `v_pro` tiene 10 vacíos en el subconjunto y 9 en el cálculo: la diferencia es una sola fila (`id` 524, `idno` 59976), con 1 ítem válido de 4, para la que el subconjunto deja vacío un índice que aquí daría 1,0. Se desconoce el criterio de mínimo de ítems de `mediaESS` (en el subconjunto hay valores con 2 de 4 ítems válidos en `v_pro`).

## Qué no se ha comprobado


- El criterio de mínimo de ítems válidos con el que `mediaESS` calculó los índices (una fila difiere).
- Las combinaciones entre variables más allá de las 12 claves y los índices (el resto de columnas se cotejó solo por distribución).

- La correspondencia con la edición 4.1.
