/* Receta equivalente al módulo ESS; referencia externa: R survey. */
(function(root){
  'use strict';
  function recipe(kind,label,onlyTable=false){
    const pre=`# ESS11 e4.2 (DOI 10.21338/ess11e04_2): ${String(label).replace(/[\r\n]/g,' ')}
# Descargar «CSV de diseño ESS», no el CSV filtrado de selección.
# Se conserva la muestra de los países seleccionados; dominio = 0 aporta cero a Taylor.
library(survey)
options(survey.lonely.psu = "fail", survey.adjust.domain.lonely = FALSE, digits = 12)
d <- read.csv("diseno_ess.csv", fileEncoding="UTF-8-BOM", stringsAsFactors=FALSE, na.strings="")
d$h <- interaction(d$pais, d$stratum, drop=TRUE)
soporte <- function(data, ok) {
  k <- unique(data[ok, c("h","psu")])
  nrow(k) - length(unique(k$h))
}
hacer_diseno <- function(data) svydesign(ids=~psu, strata=~h, weights=~anweight, nest=TRUE, data=data)
`;
    if(kind==='mean')return pre+`
estimar <- function(data) {
  ok <- data$dominio == 1 & is.finite(data$valor)
  if (!any(ok)) return(c(n=0, media=NA, EE=NA, inferior=NA, superior=NA, gl=NA, gl_soporte=NA))
  data$z <- ifelse(ok, data$valor, NA_real_)
  dis <- hacer_diseno(data)
  gs <- soporte(data, ok)
  m <- weighted.mean(data$valor[ok], data$anweight[ok])
  sin_ic <- c(n=sum(ok), media=m, EE=NA, inferior=NA, superior=NA, gl=degf(dis), gl_soporte=gs)
  if (gs < 1 || any(table(unique(data[c("h","psu")])$h) == 1)) return(sin_ic)
  e <- svymean(~z, dis, na.rm=TRUE)
  ee <- unname(SE(e)[1])
  if (!is.finite(ee) || ee <= 0) return(sin_ic)
  ic <- confint(e, df=degf(dis))
  c(n=sum(ok), media=unname(coef(e)[1]), EE=ee, inferior=ic[1], superior=ic[2], gl=degf(dis), gl_soporte=gs)
}
print(estimar(d))
print(t(vapply(split(d, d$pais), estimar, numeric(7))))
`;
    return pre+`
ok <- d$dominio == 1 & !is.na(d$x) & !is.na(d$y)
d$x[!ok] <- d$y[!ok] <- NA_character_
d$x <- as.character(d$x); d$y <- as.character(d$y)
dis <- hacer_diseno(d)
print(sum(ok))
print(table(d$x, d$y))
print(100 * prop.table(svytable(~x+y, dis), 1))
`+(onlyTable?'# PenalLab no publica un contraste para esta selección.\n':`
r <- svychisq(~x+y, dis, statistic="F", na.rm=TRUE)
print(r)
print(c(F=unname(r$statistic), gl1=unname(r$parameter[1]), gl2=unname(r$parameter[2]), p=r$p.value))
gl_soporte <- soporte(d, ok)
print(c(gl_diseno=degf(dis), gl_soporte=gl_soporte,
        p_sensibilidad=pf(r$statistic, r$parameter[1], r$parameter[1]*gl_soporte, lower.tail=FALSE)))
`);
  }
  root.PenalESSCode={recipe};
})(typeof module==='object'&&module.exports?module.exports:globalThis);
