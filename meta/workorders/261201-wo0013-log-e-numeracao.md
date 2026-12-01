# WO 0013 — Registro: log de 2026-12-01 e numeracao da WO da 3a

> **Tipo:** so DOCS — nenhum arquivo de codigo muda; nao precisa de build.
> **Config sugerida:** Haiku ou Sonnet, `/effort low`.
> **Pre-requisito:** escrita sobre `5218562`. `git status --short` ao comecar: `?? logs/2026-12-01.md` e esta WO.
> **Arquivos que o chat gravou no disco e esta WO versiona** (Edicao 0: `sha1sum`; diferente = PARE):
>   - `logs/2026-12-01.md` — `ab0ef983bafa4c21a8f0d38c0467161a18bfe778`
> **Fora do repo, NAO versionar:** `../261201-HANDOFF-BRIEF.md`.
> **Ancora semantica:** ancora que nao bater EXATAMENTE = PARE e reporte (e grave o relatorio de parada).
> **Idempotencia:** Edicao 1 e «trocar»: texto novo presente → PULE.
> **Ancoras lidas em:** recortada por script, neste turno, sobre `5218562`: `meta/specs/261130-grade-de-dados-fase3.md` (1). Simulado a partir do texto desta WO: 1 ocorrencia. Nao e titulo de secao.
> **Fim de linha:** LF.
> **Proximo comando:** nenhum.

---

## Edicao 0 — conferir hash

````
sha1sum logs/2026-12-01.md
````

## Edicao 1 — `meta/specs/261130-grade-de-dados-fase3.md` · numeracao da WO da 3a

**Substituir.** Ancora:

````
> **Status:** DECIDIDA (2026-11-30) — o dono escolheu as quatro recomendações (D1–D4, DEC-015). Próximo: WO da 3a (`wo0013`), depois a da 3b.
````

**Por:**

````
> **Status:** DECIDIDA (2026-11-30) — o dono escolheu as quatro recomendações (D1–D4, DEC-015). Próximo: WO da 3a (`wo0014` — o 0013 ficou com o registro de 2026-12-01), depois a da 3b.
````

---

## Depois de aplicar — conferencia antes do commit

- [ ] `git status --short` → exatamente: `M meta/specs/261130-grade-de-dados-fase3.md`, `?? logs/2026-12-01.md`, `?? meta/workorders/261201-wo0013-log-e-numeracao.md` (3 entradas).
- [ ] Saldo de linhas: `meta/specs/261130-grade-de-dados-fase3.md` 52 → 52 (+0).
- [ ] Contagens (unidade = linhas): `grep -c "wo0014" meta/specs/261130-grade-de-dados-fase3.md` → 1 · `grep -c "wo0013" meta/specs/261130-grade-de-dados-fase3.md` → 0.
- [ ] Sem build (so docs).

## Relatorio de aplicacao *(quem aplica preenche ao terminar)*

O de sempre, depois do push. Grave em `../AAMMDD-HHMM-code-fileview-apply-wo0013.txt` (`date +%y%m%d-%H%M`).

## Commit — blocos separados, mensagem SEM acento

````
git add meta/specs/261130-grade-de-dados-fase3.md logs/2026-12-01.md meta/workorders/261201-wo0013-log-e-numeracao.md
````

````
git commit -m "docs: log de 2026-12-01 e numeracao da WO da fase 3a" -m "wo0012 conferida; a WO da 3a passa a ser a wo0014."
````

````
git push
````

*Gerado pelo Kit de Contexto Universal v1.160.1 — 2026-11-21 — esta linha e do KIT: nao funda, substitua pela do pacote mais recente.*
