# WO 0011 — Registro: fase 2 da grade concluida (0.1.13 conferida) + transferencia de conversa

> **Tipo:** so DOCS — nenhum arquivo de codigo muda; nao precisa de build.
> **Config sugerida:** Haiku ou Sonnet, `/effort low`.
> **Pre-requisito:** escrita sobre `9dc4f65`. `git status --short` ao comecar: so `?? logs/2026-11-30.md` e esta WO.
> **Arquivos que o chat gravou no disco e esta WO versiona** (Edicao 0: `sha1sum`; diferente = PARE):
>   - `logs/2026-11-30.md` — `21b66d7056b957bb30b40f039d7c1873c71f642d`
> **Fora do repo, NAO versionar:** `../261130-HANDOFF-BRIEF.md` (artefato de transferencia).
> **Ancora semantica:** ancora que nao bater EXATAMENTE = PARE e reporte (e grave o relatorio de parada).
> **Idempotencia:** todas sao «trocar»: ja aplicada = texto novo inteiro presente, ancora ausente → PULE.
> **Ancoras lidas em:** recortadas por script, neste turno, sobre `9dc4f65`: `meta/STATUS.md` (1–3), `meta/ROADMAP.md` (4), `meta/specs/261123-grade-de-dados-fase2.md` (5), `meta/IDEAS.md` (6). Trecho literal = bloco **Ancora**, em cerca de QUATRO crases. Simulado a partir do texto desta WO: cada ancora = 1 ocorrencia. **Atencao (Edicao 6):** a ancora e um TITULO (`## 🔧 Feedback para o ASU`) — nao separe o arquivo por linhas `## `; troque a linha exata (veja a armadilha da wo0010).
> **Fim de linha:** todos LF.
> **Proximo comando:** nenhum.

---

## Edicao 0 — conferir hash

````
sha1sum logs/2026-11-30.md
````

## Edicao 1 — `meta/STATUS.md` · 0.1.13 conferida

**Substituir.** Ancora:

````
**[0.1.13]** — 2026-11-25 — Fase 2c da grade: a tabela do JSON (Formulário) usa o mesmo `DataGrid` do CSV — sem paginação (rola por dentro), ordenar pelo cabeçalho, célula selecionada com teclado, valor que não serve ao tipo deixa o campo aberto com borda vermelha; o registro completo abre pelo nº da linha ou Shift+Enter (DEC-014). Build verde; **conferência na tela pendente** (roteiro do dono, conversa 2 de 2026-11-25).
````

**Por:**

````
**[0.1.13]** — 2026-11-25 — Fase 2c da grade: a tabela do JSON (Formulário) usa o mesmo `DataGrid` do CSV — sem paginação (rola por dentro), ordenar pelo cabeçalho, célula selecionada com teclado, valor que não serve ao tipo deixa o campo aberto com borda vermelha; o registro completo abre pelo nº da linha ou Shift+Enter (DEC-014). Build verde (`9dc4f65`); **conferido na tela pelo dono em 2026-11-30: 10/10 ok.** Fase 2 da grade fechada.
````

## Edicao 2 — `meta/STATUS.md` · backlog: titular do LICENSE

**Substituir.** Ancora:

````
- [ ] **Fase 3 da grade (DEC-013):** filtro por coluna com facetas e chips; ordenação em níveis (Shift+clique). Spec a escrever pelo chat, com a Mapoteca como referência (`ColumnFilter.svelte`, `filter/spec.ts`).
````

**Por:**

````
- [ ] **Fase 3 da grade (DEC-013):** filtro por coluna com facetas e chips; ordenação em níveis (Shift+clique). Spec a escrever pelo chat, com a Mapoteca como referência (`ColumnFilter.svelte`, `filter/spec.ts`).
- [ ] **Confirmar o titular do `LICENSE` (MIT):** hoje `Copyright (c) 2026 joaolucas-nds` (o dono do remoto) — `[não confirmado pelo dono]`; se for outro nome, troca de uma linha.
````

## Edicao 3 — `meta/STATUS.md` · ultima conversa

**Substituir.** Ancora:

````
**2026-11-25 (chat + Code, wo0008–wo0010)** — Fase 2 da grade: 0.1.11 desfazer por arquivo (conferida 7/7), 0.1.12 `DataGrid` no CSV (`686097c`, conferida 1–9 + 50 mil linhas), 0.1.13 `ArrayTable` no `DataGrid` (DEC-014, wo0010, conferência pendente).
````

**Por:**

````
**2026-11-30 (chat, wo0011)** — 0.1.13 conferida 10/10 `[relatado pelo dono]`; fase 2 fechada. Conversa transferida: `../261130-HANDOFF-BRIEF.md`. Próxima: spec da fase 3.

**2026-11-25 (chat + Code, wo0008–wo0010)** — Fase 2 da grade: 0.1.11 desfazer por arquivo (conferida 7/7), 0.1.12 `DataGrid` no CSV (`686097c`, conferida 1–9 + 50 mil linhas), 0.1.13 `ArrayTable` no `DataGrid` (DEC-014, wo0010, `9dc4f65`).
````

## Edicao 4 — `meta/ROADMAP.md` · fase 2 conferida

**Substituir.** Ancora:

````
- [x] Fase 2 — base: `DataGrid` sobre TanStack Table v8, largura de coluna estável, célula selecionada com teclado, desfazer por arquivo — 2a 0.1.11 e 2b 0.1.12 conferidas; 2c (`ArrayTable` no `DataGrid`) 0.1.13, conferência pendente.
````

**Por:**

````
- [x] Fase 2 — base: `DataGrid` sobre TanStack Table v8, largura de coluna estável, célula selecionada com teclado, desfazer por arquivo — 2a 0.1.11 e 2b 0.1.12 conferidas; 2c (`ArrayTable` no `DataGrid`) 0.1.13 conferida 10/10 em 2026-11-30.
````

## Edicao 5 — `meta/specs/261123-grade-de-dados-fase2.md` · status concluida

**Substituir.** Ancora:

````
> **Status:** 2a (`wo0008`, 0.1.11) e 2b (`wo0009`, `686097c`, 0.1.12) aplicadas e conferidas na tela (7/7 e 10/10, com 50 mil linhas sem travar, 2026-11-25); 2c em WO (`wo0010`, versão 0.1.13).
````

**Por:**

````
> **Status:** **concluída** — 2a (`wo0008`, 0.1.11, 7/7), 2b (`wo0009`, `686097c`, 0.1.12, 10/10 com 50 mil linhas sem travar) e 2c (`wo0010`, `9dc4f65`, 0.1.13, 10/10 em 2026-11-30) conferidas na tela pelo dono. Os critérios abaixo ficam como registro do que foi conferido.
````

## Edicao 6 — `meta/IDEAS.md` · Feedback para o Kit: dois achados

**Substituir.** Ancora:

````
## 🔧 Feedback para o ASU
````

**Por:**

````
- **2026-11-25 — O `/wrap` relatado como feito não chegou ao disco.** O dono escreveu «wo0008 aplicada e wrap feito», mas não havia commit do wrap nem «0.1.11» em STATUS/CHANGELOG/ROADMAP; o chat só viu porque procurou a versão nos três arquivos antes de escrever a WO seguinte. O registro entrou na wo0009. Sugestão ao kit: o `/wrap` gravar relatório na pasta-pai como o `/apply-wo` (com o commit), e o ritual do chat conferir a versão nos docs de estado, não só o `git log`.
- **2026-11-25 — Âncora que é título de seção quebra script que corta por título.** Na wo0010 a âncora «## 💬 Última conversa» fez o script do Code (que separa seções por linhas com `## `) parar no meio; a segunda rodada seguiu por idempotência, sem dano. Na mesma WO, o sha1 de DEPOIS pegou um `JsonViewer.jsx` gravado com `\r\r\n`. Lições: em WO, prefira âncora na linha de CONTEÚDO logo abaixo do título; e arquivo substituído inteiro leva sha1 de depois — foi o que segurou o CR duplicado.

## 🔧 Feedback para o ASU
````

---

## Depois de aplicar — conferencia antes do commit

- [ ] `git status --short` → exatamente: `M meta/IDEAS.md`, `M meta/ROADMAP.md`, `M meta/STATUS.md`, `M meta/specs/261123-grade-de-dados-fase2.md`, `?? logs/2026-11-30.md`, `?? meta/workorders/261130-wo0011-registro-fase2-concluida.md` (6 entradas).
- [ ] Saldo de linhas (`wc -l`, simulado a partir deste texto): `meta/IDEAS.md` 130 → 133 (+3) · `meta/ROADMAP.md` 70 → 70 (+0) · `meta/STATUS.md` 55 → 58 (+3) · `meta/specs/261123-grade-de-dados-fase2.md` 45 → 45 (+0). Saldo diferente = VERMELHO.
- [ ] Contagens (unidade = linhas): `grep -c "conferido na tela pelo dono em 2026-11-30: 10/10" meta/STATUS.md` → 1 · `grep -c "^## 🔧 Feedback para o ASU" meta/IDEAS.md` → 1 · `grep -c "^- \*\*2026-11-25 — " meta/IDEAS.md` → 2 · `grep -c "conferencia pendente\|conferência pendente" meta/ROADMAP.md` → 0.
- [ ] Sem build (so docs).

## Relatorio de aplicacao *(quem aplica preenche ao terminar)*

O de sempre, depois do push. Grave em `../AAMMDD-HHMM-code-fileview-apply-wo0011.txt` (`date +%y%m%d-%H%M`).

## Commit — blocos separados, mensagem SEM acento

````
git add meta/STATUS.md meta/ROADMAP.md meta/IDEAS.md meta/specs/261123-grade-de-dados-fase2.md logs/2026-11-30.md meta/workorders/261130-wo0011-registro-fase2-concluida.md
````

````
git commit -m "docs: fase 2 da grade concluida (0.1.13 conferida 10/10)" -m "Registra a conferencia do dono, o titular do LICENSE a confirmar, dois achados no Feedback para o Kit e o log de 2026-11-30."
````

````
git push
````

*Gerado pelo Kit de Contexto Universal v1.160.1 — 2026-11-21 — esta linha e do KIT: nao funda, substitua pela do pacote mais recente.*
