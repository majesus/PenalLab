# node tests/ess_survey_fixture.js /tmp/ess-survey-reference
# Rscript tests/ess_survey_reference.R /tmp/ess-survey-reference
# Referencia externa: código de producción JS no interviene en las estimaciones R.
suppressPackageStartupMessages(library(survey))
options(survey.lonely.psu="fail", survey.adjust.domain.lonely=FALSE)
if (!exists("reference_dir")) reference_dir <- commandArgs(trailingOnly=TRUE)[1]
read <- function(name) read.csv(file.path(reference_dir, paste0(name,".csv")),
                               na.strings="", stringsAsFactors=FALSE)
same <- function(a,b,what,tol=2e-8) {
  stopifnot(length(a)==length(b),all(is.finite(a)),all(is.finite(b)))
  if(any(abs(a-b)>tol*pmax(1,abs(b)))) stop(what,": R=",paste(a,collapse=";"),"; JS=",paste(b,collapse=";"))
}
expected <- read("reference_expected")
for (i in seq_len(nrow(expected))) {
  e <- expected[i,]
  d <- read(e$id)
  d$h <- interaction(d$pais,d$stratum,drop=TRUE)
  ok <- d$dominio==1 & if (e$kind=="mean") is.finite(d$valor) else complete.cases(d[c("x","y")])
  q <- unique(d[ok,c("h","psu")]); gs <- nrow(q)-length(unique(q$h))
  if (e$kind=="mean") d$valor[!ok] <- NA_real_ else d$x[!ok] <- d$y[!ok] <- NA_character_
  des <- svydesign(ids=~psu,strata=~h,weights=~anweight,nest=TRUE,data=d)
  same(c(sum(ok),degf(des),gs),c(e$n,e$df,e$supportDf),e$id)
  if (e$kind=="mean") {
    z <- svymean(~valor, des, na.rm=TRUE)
    same(c(coef(z),SE(z),confint(z,df=degf(des))), c(e$m,e$se,e$lo,e$hi), e$id)
    # Contrasta también con una subpoblación explícita de R, no con un diseño reconstruido.
    z2 <- svymean(~valor, subset(des,dominio==1), na.rm=TRUE)
    same(c(coef(z2),SE(z2)),c(e$m,e$se),paste(e$id,"subset"))
  } else {
    z <- svychisq(~x+y,des,statistic="F",na.rm=TRUE)
    ps <- pf(z$statistic,z$parameter[1],z$parameter[1]*gs,lower.tail=FALSE)
    same(c(z$statistic,z$parameter,z$p.value,ps),c(e$F,e$df1,e$df2,e$p,e$pSupport),e$id)
    exact <- read(paste0(e$id,"_cells"))
    w <- prop.table(svytable(~x+y,des),1); n <- table(d$x,d$y)
    for (j in seq_len(nrow(exact))) {
      a <- exact[j,]
      same(c(n[a$x,a$y],w[a$x,a$y]),c(a$n,a$pct),paste(e$id,a$x,a$y))
    }
  }
  cat("OK",e$id,"\n")
}
cat("R survey",as.character(packageVersion("survey")),":",nrow(expected),"escenarios contrastados.\n")
