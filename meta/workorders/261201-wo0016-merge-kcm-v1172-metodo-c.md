# WO 0016 — Merge do KCM v1.172.0 e adocao do metodo C

> **Por que WO:** lote grande (o merge de um update do kit: 16 arquivos, `.claude/` incluido). Sem ele, seria bloco de git.
> **Forma:** conferencia · **Tipo:** so doc (nenhum arquivo de `src/` muda)
> **Ancoras lidas em:** HEAD `85280b9` («feat(abas): clique do meio fecha a aba e o item da Sidebar»), com `GIT_OPTIONAL_LOCKS=0 git log -3 --oneline` em 2026-12-01; `git status --short` de partida: os 16 ` M` do inventario abaixo (mais esta WO como `??`).
> **Verificado pelo chat:** sem build nem teste — so documentos e configuracao do Code. A rede e a troca exata (cada ancora contada = 1 antes de gravar) e a fusao de tres vias conferida por script: nenhuma linha do pacote v1.172.0 falta no resultado sem ter sido trocada pela versao especializada deste projeto. `.claude/settings.json` valida como JSON. As 6 marcas «Gerado pelo Kit» dizem v1.172.0.
> **Aprovacao do dono:** «Método C: sim (registre em DECISIONS); roteiro ok vale para a 0.1.14 e a 0.1.15; pode fundir» — 2026-12-01, no chat. Registrada na DEC-016.
> **Proximo comando:** nenhum.

Esta e a **primeira WO de conferencia** do projeto e ja usa as skills novas: o `/apply-wo` que voce vai rodar e o da v1.172.0, gravado pelo chat junto com o resto (o arquivo dela esta no inventario). Siga a secao «WO de conferencia» dele.

## Inventario

| Arquivo | O que muda | + / − | EOL | sha1sum |
|---|---|---|---|---|
| `.claude/settings.json` | pacote: libera `git pull` | 1 / 0 | lf | `f0e74a4c69d61d5fa38905bc680298a8220c6b34` |
| `.claude/skills/apply-wo/SKILL.md` | skill do pacote v1.172.0 (forma conferencia) | 4 / 3 | lf | `3481c03eddba41b2a530aa2755577b7f99c9d102` |
| `.claude/skills/sondar/SKILL.md` | skill do pacote v1.172.0 (so a marca de versao) | 1 / 1 | lf | `5b7b0031b42ebfd3551cc8f89a447256c24b677f` |
| `.claude/skills/wrap/SKILL.md` | skill do pacote v1.172.0 (metodo C, STATUS rolante) | 6 / 5 | lf | `11ef87785a5d95c06b6caa10c4b69446a5a4504f` |
| `CLAUDE.md` | fusao: WO de conferencia, menu por AskUserQuestion, secao de auditoria | 7 / 2 | lf | `ec4fda7a51edff0d5f4c44d7a3dbc9f878cc180e` |
| `INSTRUCOES-DO-PROJETO.md` | fusao: modo metodo C, pedir a pasta-pai, Commit e Registre do pacote | 4 / 4 | lf | `8f899e681c47aa3b995324465794aafcc47dd775` |
| `logs/2026-12-01.md` | Conversa 4 | 16 / 0 | lf | `1ca43751b12cefe31f7b7f9770eea283cb62dc2e` |
| `meta/CEREBRO.md` | fusao com o pacote v1.172.0 (metodo C; o «como» de analise/refino/higiene foi para o GUIA) | 35 / 48 | lf | `9196177a4a3dca137e7fc5932b4e1b960eadb0e9` |
| `meta/CONTEXT.md` | «Sobre o sistema de documentacao» no metodo C | 4 / 4 | lf | `dc2ab2ffcb9aab6ba66331a20e53b0d72989fdfc` |
| `meta/DECISIONS.md` | DEC-016 | 19 / 0 | lf | `76d8a09a4728e60531a0b8f1b88b8ee1cad7e40c` |
| `meta/GLOSSARY.md` | Raia, Metodo C, WO de conferencia, Troca exata | 4 / 1 | lf | `78bd52977f077013378c6919c1dd99499cdde64b` |
| `meta/GUIA-DO-KIT.md` | do kit, substituido inteiro (4 secoes novas) | 61 / 1 | lf | `b2e1bb5fcf4fbdbeae3edb0acc945dc82e3c2a17` |
| `meta/IDEAS.md` | Feedback para o Kit: fusao de tres vias | 1 / 0 | lf | `d76f4b94e2cf21620d76dfd7a5b04925b4c80119` |
| `meta/ROADMAP.md` | fase 3: 3a conferida | 1 / 1 | lf | `76357d8745e3f2d7e6507817bb4a04611530ebd6` |
| `meta/STATUS.md` | 0.1.14 e 0.1.15 conferidas; pendencia do painel; alarme do metodo C; ultima conversa | 8 / 4 | lf | `efa4af54638c6b8f47caebda3fdd1abcee98c1e7` |
| `meta/workorders/_TEMPLATE.md` | molde do pacote v1.172.0 (forma conferencia) | 33 / 2 | lf | `1f7413799200293d8d2c535d4b0a090f03923576` |

`+ / −` medido na VM do chat com `git -c core.autocrlf=true diff --numstat`. Fim de linha: todos LF na arvore (`git ls-files --eol` → `w/lf`); o aviso «LF will be replaced by CRLF» do git no Windows e inofensivo, como nas WOs anteriores.

## Passos

1. `git pull --ff-only`; HEAD = `85280b9`. Diferente: PARE.
2. `git status --short` = exatamente os 16 ` M` do inventario mais `?? meta/workorders/261201-wo0016-merge-kcm-v1172-metodo-c.md`. Faltou ou sobrou: PARE.
3. `sha1sum` dos 16 e `git diff --numstat` = o inventario; o fim de linha por `git ls-files --eol`, nunca por `grep` de CR. Diferente: PARE.
4. Leia o diff inteiro, sem cortar linha. Sem build (so doc): nao rode `npm run build`.
5. `git add` so dos 16 caminhos do inventario e desta WO; `git diff --cached --stat` conferido caminho a caminho contra o inventario ANTES do commit; commit; push; relatorio em `../AAMMDD-HHMM-code-fileview-apply-wo0016.txt`.
6. Nao reescreva nada e nao escreva em doc: achado vai no relatorio, e o chat registra.

## Commit

```
git add .claude/settings.json .claude/skills/apply-wo/SKILL.md .claude/skills/sondar/SKILL.md .claude/skills/wrap/SKILL.md CLAUDE.md INSTRUCOES-DO-PROJETO.md logs/2026-12-01.md meta/CEREBRO.md meta/CONTEXT.md meta/DECISIONS.md meta/GLOSSARY.md meta/GUIA-DO-KIT.md meta/IDEAS.md meta/ROADMAP.md meta/STATUS.md meta/workorders/_TEMPLATE.md meta/workorders/261201-wo0016-merge-kcm-v1172-metodo-c.md
```

```
git commit -m "docs: merge do KCM v1.172.0 e adocao do metodo C (DEC-016)" -m "CEREBRO, Instrucoes, CLAUDE.md e settings fundidos por tres vias; GUIA, skills e molde de WO do pacote. Registra 0.1.14 e 0.1.15 conferidas pelo dono."
```

```
git push
```
