# WO 0015 — Abas: clique do meio fecha a aba e o item da Sidebar

> **Tipo:** mista — CODIGO (2 edicoes ancoradas, arquivos CRLF) + registro nos meta/ e no log do dia.
> **Config sugerida:** Sonnet, `/effort low`.
> **Pre-requisito:** escrita sobre `2a81af6`. `git status --short` ao comecar: SO esta WO (`?? meta/workorders/261201-wo0015-clique-do-meio-fecha-aba.md`). Outra entrada = PARE.
> **Base:** ideia de 2026-11-10 no IDEAS («Abas: fechar com o botão do meio do mouse», `[relatado pelo dono]`); pedido do dono em 2026-12-01. Sem decisao nova: usa o mesmo `closeFile` do ✕ (que ja pergunta quando ha alteracao nao salva, analise 261117 G1).
> **Arquivos que o chat gravou no disco e esta WO versiona:** nenhum alem desta WO.
> **Guarda (Edicao 0; diferente = PARE):** sha1 na arvore de trabalho —
> - `src/App.jsx` = `4cd8e19ec9396b76410bd7f9f72d6cfb557e379a` (188 linhas, CRLF)
> - `src/components/Sidebar.jsx` = `3e36394c2a75f97ce020c214a0995a357dd91ce6` (131 linhas, CRLF)
> - `meta/IDEAS.md` = `c7ef6f35d2585dfd898cba62b3f8f55886ed7cef` (134 linhas, LF)
> - `meta/STATUS.md` = `dda7ac958888eae8690f3827b8e1c49b78cbb1e4` (63 linhas, LF)
> - `meta/CHANGELOG.md` = `14bd7c12726e716c96ab6367c9c1f1c3426c7ece` (162 linhas, LF)
> - `logs/2026-12-01.md` = `5f24fd611025184f53c9601f927c8e61396d0700` (49 linhas, LF)
> **Ancora semantica:** ancora que nao bater EXATAMENTE (1 ocorrencia) = PARE e reporte, e grave o relatorio de parada.
> **Idempotencia:** ja aplicada = o texto novo INTEIRO esta no arquivo → PULE e diga no relatorio. Nas Edicoes 3a, 3b e 4b o texto novo REESCREVE a ancora (ela nao fica dentro dele): ali, ja aplicada = texto novo presente E ancora ausente. Nas demais a ancora fica DENTRO do texto novo.
> **Ancoras lidas em:** recortadas por script, neste turno, de um clone de `2a81af6` (o mesmo commit do disco, conferido pelos sha1 acima medidos no disco): `src/App.jsx` (1), `src/components/Sidebar.jsx` (2), `meta/IDEAS.md` (3a–3c), `meta/STATUS.md` (4a–4c), `meta/CHANGELOG.md` (5), `logs/2026-12-01.md` (6). Simulado a partir do TEXTO desta WO: cada ancora = 1 ocorrencia.
> **Fim de linha:** `src/App.jsx` e `src/components/Sidebar.jsx` sao **CRLF** na arvore — grave a ancora e o texto novo das Edicoes 1 e 2 com `\r\n` (python com `newline=''`). Os meta/ e o log sao LF.
> **sha1 de DEPOIS (diferente = VERMELHO):**
> - `src/App.jsx` = `c5fb9e01331726c7be3db955155a345a7bf41906` (193 linhas, CRLF)
> - `src/components/Sidebar.jsx` = `b74f2429cc0c668df2405f44c642a735865fdc20` (135 linhas, CRLF)
> **Validacao ja feita pelo chat (nao substitui o build):** o `App` inteiro, com estas duas edicoes, rodou em jsdom 24 (React 18.3.1): 12/12 — mousedown do meio cancelado (sem rolagem automatica) e sem fechar sozinho; auxclick do meio fecha pela aba e pela Sidebar; botao direito nao fecha; mousedown esquerdo intacto; arquivo nao salvo pergunta (Cancelar mantem, pela aba e pela Sidebar; OK fecha); o ✕ continua fechando. Contra o codigo de antes: 4/12 (prova de vida). Regressao da 3a no `2a81af6`: CSV 65/65, JSON 23/23.
> **Proximo comando:** nenhum — conferencia na tela e do dono, pelo roteiro entregue no chat no mesmo turno.

> **Canal dos meta neste ciclo = CODE.** Esta WO E o registro: aplique as Edicoes 3–6 (texto do chat; o Code so posiciona).

---

## 1. Por que

Como nas abas do navegador: o botao do meio numa aba (e no item da barra lateral) fecha o arquivo. Mesmo caminho do ✕ (`closeFile`), logo arquivo com alteracao nao salva pergunta antes. O `mousedown` do meio e cancelado porque, no Windows, ele liga a rolagem automatica (a «bussola» de rolar) em cima da barra de abas; o fechamento vem no `auxclick`, que o navegador dispara so quando o botao do meio solta sobre o mesmo elemento.

De passagem (Edicao 4b): registra no STATUS um bug medido pelo chat — CSV separado por `;` e regravado com `,` na primeira edicao, e o BOM do Excel se perde. So o REGISTRO; o conserto e outra WO.

---

## Edicao 0 — conferir a guarda

````
git status --short
sha1sum src/App.jsx src/components/Sidebar.jsx meta/IDEAS.md meta/STATUS.md meta/CHANGELOG.md logs/2026-12-01.md
````

Esperado: so esta WO no `git status`; os 6 sha1 do cabecalho.


## Edicao 1 — `src/App.jsx` · aba: clique do meio fecha

**Ancora:**

````
      onClick={() => setActiveId(file.id)}
````

**Substituir por:**

````
      onClick={() => setActiveId(file.id)}
      // Botao do meio fecha a aba, como no navegador (mesma confirmacao do ✕
      // para arquivo nao salvo). O mousedown do meio e cancelado para o Windows
      // nao ligar a rolagem automatica; o fechamento vem no auxclick.
      onMouseDown={e => { if (e.button === 1) e.preventDefault() }}
      onAuxClick={e => { if (e.button === 1) { e.preventDefault(); closeFile(file.id) } }}
````

## Edicao 2 — `src/components/Sidebar.jsx` · item: clique do meio fecha

**Ancora:**

````
              onClick={() => setActiveId(file.id)}
````

**Substituir por:**

````
              onClick={() => setActiveId(file.id)}
              // Botao do meio fecha o arquivo, como na aba (mesma confirmacao
              // do ✕); o mousedown do meio e cancelado (rolagem automatica).
              onMouseDown={e => { if (e.button === 1) e.preventDefault() }}
              onAuxClick={e => { if (e.button === 1) { e.preventDefault(); closeFile(file.id) } }}
````

## Edicao 3a — `meta/IDEAS.md` · tirar a ideia das Ativas (metade 1 de MOVER)

**Ancora:**

````
### 2026-11-10 — Abas: fechar com o botão do meio do mouse
`[relatado pelo dono]` Como nas abas do navegador: clique do meio numa aba (e no item da Sidebar) fecha o arquivo. Mesma regra do ✕ atual — arquivo com alteração não salva precisa de confirmação ou do mesmo comportamento que o ✕ já tem.

### 2026-11-10 — Abas: atalhos de teclado para fechar e alternar
````

**Substituir por:**

````
### 2026-11-10 — Abas: atalhos de teclado para fechar e alternar
````

## Edicao 3b — `meta/IDEAS.md` · referencia na ideia dos atalhos

**Ancora:**

````
`[relatado pelo dono]` Fechar a aba ativa e alternar entre abas pelo teclado, no espírito de Ctrl+W e Ctrl+PgDn/PgUp. **Confirmado em 2026-11-11 (pesquisa do chat):** no Windows o Chrome reserva Ctrl+N, Ctrl+W, Ctrl+T, Ctrl+Tab, Ctrl+Shift+Tab e Ctrl+PgUp/PgDn — a página nem recebe esses atalhos (proposital: impede um site de prender o usuário numa aba). Saídas: atalhos próprios (ex.: Alt+W, Alt+←/→) e o clique do meio (ideia acima). Atalhos como Ctrl+P e Ctrl+S chegam à página primeiro e podem ser usados.
````

**Substituir por:**

````
`[relatado pelo dono]` Fechar a aba ativa e alternar entre abas pelo teclado, no espírito de Ctrl+W e Ctrl+PgDn/PgUp. **Confirmado em 2026-11-11 (pesquisa do chat):** no Windows o Chrome reserva Ctrl+N, Ctrl+W, Ctrl+T, Ctrl+Tab, Ctrl+Shift+Tab e Ctrl+PgUp/PgDn — a página nem recebe esses atalhos (proposital: impede um site de prender o usuário numa aba). Saídas: atalhos próprios (ex.: Alt+W, Alt+←/→) e o clique do meio (feito na 0.1.15). Atalhos como Ctrl+P e Ctrl+S chegam à página primeiro e podem ser usados.
````

## Edicao 3c — `meta/IDEAS.md` · registrar nas Concluidas (metade 2 de MOVER)

**Ancora:**

````
- **JSON Formulário: validar o tipo ao editar** (ideia de 2026-11-07) — 0.1.9, FIX-004: texto que não serve ao tipo não grava; `null` infere o tipo.
````

**Substituir por:**

````
- **JSON Formulário: validar o tipo ao editar** (ideia de 2026-11-07) — 0.1.9, FIX-004: texto que não serve ao tipo não grava; `null` infere o tipo.
- **Abas: fechar com o botão do meio do mouse** (ideia de 2026-11-10, `[relatado pelo dono]`) — 0.1.15: clique do meio na aba e no item da Sidebar fecha o arquivo, com a mesma confirmação do ✕ para arquivo não salvo.
````

## Edicao 4a — `meta/STATUS.md` · versao 0.1.15

**Ancora:**

````
**[0.1.14]** — 2026-12-01 — Fase 3a da grade (DEC-015): ▾ no cabeçalho filtra por valores (três estados, contagem com os filtros das outras colunas, busca sem acento, até 200 valores), chips com «Limpar filtros», ordenação em níveis (Shift+clique, até 3), Alt+↓; linha editada fica à vista (o «+ Linha» não limpa mais a busca); filtros, busca e ordem guardados por arquivo aberto; o JSON ganha busca na tabela. Build verde (commit da wo0014); **conferência na tela pendente (roteiro do dono de 2026-12-01).**
````

**Substituir por:**

````
**[0.1.15]** — 2026-12-01 — Abas: clique do meio na aba e no item da Sidebar fecha o arquivo (arquivo não salvo pede a mesma confirmação do ✕). Build verde (commit da wo0015); **conferência na tela pendente (roteiro do dono de 2026-12-01).**
**[0.1.14]** — 2026-12-01 — Fase 3a da grade (DEC-015): ▾ no cabeçalho filtra por valores (três estados, contagem com os filtros das outras colunas, busca sem acento, até 200 valores), chips com «Limpar filtros», ordenação em níveis (Shift+clique, até 3), Alt+↓; linha editada fica à vista (o «+ Linha» não limpa mais a busca); filtros, busca e ordem guardados por arquivo aberto; o JSON ganha busca na tabela. Build verde (commit da wo0014); **conferência na tela pendente (roteiro do dono de 2026-12-01).**
````

## Edicao 4b — `meta/STATUS.md` · bug achado: CSV com ponto e virgula

**Ancora:**

````
- Nenhum bug conhecido no produto.
````

**Substituir por:**

````
- **CSV separado por `;` (padrão do Excel em pt-BR) é regravado com `,` na primeira edição** — o `Papa.parse` detecta o `;`, mas o `serialize` do `CsvViewer` chama `Papa.unparse` sem `delimiter`; um `10,5` vira `"10,5"`. Também se perde o BOM (`\uFEFF`) que o Excel põe no início: o `Papa.parse` o tira e o `serialize` não devolve. Quebra a regra da DEC-013 (arquivo volta no formato original). `[medido pelo chat em 2026-12-01: papaparse 5.4.1 no contêiner, entrada `id;nome;valor` → saída `id,nome,valor`]` Conserto: guardar `meta.delimiter` e se havia BOM, e passar ao `unparse`. Ainda não corrigido.
````

## Edicao 4c — `meta/STATUS.md` · ultima conversa

**Ancora:**

````
**2026-12-01 (chat, wo0014)** — Fase 3a escrita e testada pelo chat (jsdom: CSV 65/65, JSON 23/23, 3 mil linhas 6/6; motor com 50 mil linhas medido sem DOM). Próximo: roteiro do dono da 0.1.14, depois a WO da 3b.
````

**Substituir por:**

````
**2026-12-01 (chat, wo0015)** — wo0014 aplicada pelo Code (`2a81af6`, build verde). wo0015 escrita: clique do meio fecha aba e item da Sidebar (teste do chat 12/12). Achado: CSV com `;` é regravado com `,` (ver Quebrado). Panorama de tudo que está em aberto entregue no chat. Próximo: roteiros da 0.1.14 e 0.1.15.

**2026-12-01 (chat, wo0014)** — Fase 3a escrita e testada pelo chat (jsdom: CSV 65/65, JSON 23/23, 3 mil linhas 6/6; motor com 50 mil linhas medido sem DOM). Próximo: roteiro do dono da 0.1.14, depois a WO da 3b.
````

## Edicao 5 — `meta/CHANGELOG.md` · entrada 0.1.15

**Ancora:**

````
## [0.1.14] — 2026-12-01
````

**Substituir por:**

````
## [0.1.15] — 2026-12-01
### Adicionado
- **Abas — clique do meio fecha:** o botão do meio do mouse numa aba ou num item da barra lateral fecha o arquivo, como no navegador. Arquivo com alteração não salva pergunta antes, igual ao ✕.

---

## [0.1.14] — 2026-12-01
````

## Edicao 6 — `logs/2026-12-01.md` · Conversa 3

**Ancora:**

````
wo0014 escrita. Próximo: aplicar no Code, roteiro do dono da 0.1.14; depois a WO da 3b.
````

**Substituir por:**

````
wo0014 escrita. Próximo: aplicar no Code, roteiro do dono da 0.1.14; depois a WO da 3b.

---

## Conversa 3 — chat (planejamento): wo0014 conferida no registro, wo0015 e panorama do que está em aberto

### Feito
- Relatório `../261201-0737-code-fileview-apply-wo0014.txt` lido: `2a81af6` empurrado, build verde, sha1/saldo/contagens iguais aos previstos, nenhum desvio `[medido por instrumento: relatório do Code e git log lido pelo chat]`. Arquivados em `zz_notas-arquivadas/`: esse relatório, o da wo0013 e o `261201-HANDOFF-BRIEF.md`.
- Pergunta do dono: o clique do meio para fechar aba ainda não existia (só a ideia de 2026-11-10 no IDEAS; nenhum `auxclick` no código). Escrita a `meta/workorders/261201-wo0015-clique-do-meio-fecha-aba.md` (0.1.15). Teste do chat (jsdom, `App` inteiro): 12/12; falha contra o código de antes.
- Panorama de ideias, fases, correções e sugestões em aberto entregue no chat, com recomendações novas.

### Bugs
- **CSV com `;` vira `,` na primeira edição, e o BOM se perde** — medido pelo chat com papaparse 5.4.1; registrado em STATUS → Quebrado. Sem FIX ainda (não corrigido).

### Aprendizados / armadilhas
- Teste jsdom do `App` com `esbuild --splitting`: o pedaço do react-dom pode rodar ANTES do arquivo que monta o jsdom, e o React passa a se achar fora do navegador (o `onChange` do textarea some, erro `attachEvent`). Saída: montar o jsdom por `node --import` antes de carregar o pacote.

### Onde parei
wo0015 escrita. Próximo: aplicar no Code; o dono passa os roteiros da 0.1.14 e da 0.1.15.
````

---

## Fora de escopo

- Corrigir o CSV com `;` e o BOM (proxima WO, se o dono quiser).
- Atalhos de teclado para fechar/alternar abas (outra ideia do IDEAS).

## Armadilhas desta WO

- Delimite cada bloco pela cerca de QUATRO crases, nunca por linhas que comecam com `#` (Edicoes 3a, 5 e 6 tem titulos dentro dos blocos).
- Edicoes 3a + 3c sao as duas metades de um MOVER (tirar das Ativas, registrar nas Concluidas): aplique as duas ou nenhuma.

---

## Depois de aplicar — conferencia antes do commit

- [ ] `npm run build` sem erro. Erro → PARE (menu do CLAUDE.md, sem commit).
- [ ] sha1 de DEPOIS dos 2 arquivos de codigo = os do cabecalho.
- [ ] `git status --short` → exatamente: `M logs/2026-12-01.md`, `M meta/CHANGELOG.md`, `M meta/IDEAS.md`, `M meta/STATUS.md`, `M src/App.jsx`, `M src/components/Sidebar.jsx`, `?? meta/workorders/261201-wo0015-clique-do-meio-fecha-aba.md` (7 entradas).
- [ ] Saldo de linhas (`wc -l`, simulado a partir deste texto):
      `src/App.jsx` 188 → 193 (+5) ·
      `src/components/Sidebar.jsx` 131 → 135 (+4) ·
      `meta/IDEAS.md` 134 → 132 (-2) ·
      `meta/STATUS.md` 63 → 66 (+3) ·
      `meta/CHANGELOG.md` 162 → 168 (+6) ·
      `logs/2026-12-01.md` 49 → 67 (+18). Saldo diferente = VERMELHO.
- [ ] Contagens (`grep -c`, unidade = LINHA; negativas ancoradas em `^`):
      `grep -c 'onAuxClick' src/App.jsx` → 1 ·
      `grep -c 'onAuxClick' src/components/Sidebar.jsx` → 1 ·
      `grep -c '^\*\*\[0.1.15\]\*\*' meta/STATUS.md` → 1 ·
      `grep -c '^## \[0.1.15\]' meta/CHANGELOG.md` → 1 ·
      `grep -c '^### 2026-11-10 — Abas: fechar com o botão do meio' meta/IDEAS.md` → 0 ·
      `grep -c '^- \*\*Abas: fechar com o botão do meio' meta/IDEAS.md` → 1 ·
      `grep -c '^- Nenhum bug conhecido' meta/STATUS.md` → 0 ·
      `grep -c '^## Conversa 3' logs/2026-12-01.md` → 1.
- [ ] **Chega no ramo?** `App.jsx` → `FileTab` (div da aba) → `onAuxClick` → `closeFile`; `Sidebar.jsx` → item da lista → `onAuxClick` → `closeFile` (o mesmo do ✕, com o `window.confirm` do arquivo nao salvo).
- [ ] Se rodou `npm run dev`, encerre.

## Relatorio de aplicacao *(quem aplica preenche ao terminar)*

O de sempre, DEPOIS do push. Grave em `../AAMMDD-HHMM-code-fileview-apply-wo0015.txt` (`date +%y%m%d-%H%M`).

## Commit — blocos separados, mensagem SEM acento

````
git add src/App.jsx src/components/Sidebar.jsx meta/IDEAS.md meta/STATUS.md meta/CHANGELOG.md logs/2026-12-01.md meta/workorders/261201-wo0015-clique-do-meio-fecha-aba.md
````

````
git commit -m "feat(abas): clique do meio fecha a aba e o item da Sidebar" -m "Mesmo closeFile do X, com a confirmacao do arquivo nao salvo; mousedown do meio cancelado para nao ligar a rolagem automatica. Registra o bug do CSV com ponto e virgula. Versao 0.1.15."
````

````
git push
````

*Gerado pelo Kit de Contexto Universal v1.160.1 — 2026-11-21 — esta linha e do KIT: nao funda, substitua pela do pacote mais recente.*
