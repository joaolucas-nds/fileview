# FileView — guia para o Claude Code

> Arquivo-raiz lido pelo Claude Code em todo turno. Mantenha CURTO (< 200 linhas — custa token em todo turno).
> Regra prática: se remover uma linha e o Claude ainda acerta, ela não pertence aqui. Procedural detalhado → vira skill em `.claude/skills/`.
> O comportamento detalhado do assistente está em `meta/CEREBRO.md`.

## Ritual de início
Leia `meta/CEREBRO.md` → `meta/CONTEXT.md` → `meta/STATUS.md` antes de agir. Confirme em uma frase o que entendeu.

## Projeto em uma linha
SPA React 18 + Vite 5 (JS/JSX, sem TypeScript), 100% client-side, que visualiza/edita `.md`, `.json`, `.csv`, `.pdf` e configs de texto. Armadilhas e peças críticas: `meta/CONTEXT.md`.

## Build / validação
- Build: `npm run build` (Vite → `dist/`). É a única validação automática: **não há suíte de testes**.
- Dev local: `npm run dev` — servidor que fica rodando; quem abre, fecha (não deixe processo vivo ao terminar).
- Mudança de código: rode `npm run build` antes de commitar; o que só a tela responde (comportamento no navegador) vai como **roteiro de teste para o dono**, cada item dizendo o que se vê quando está certo.
- Mudança só de doc (meta/, CLAUDE.md, .claude/) NÃO precisa de build; a rede é o `git diff`.
- **`git push` na `main` publica em produção**: o GitHub Actions (`.github/workflows/deploy.yml`) faz o build e o deploy no GitHub Pages (`https://joaolucas-nds.github.io/fileview/`). Build vermelho = não empurre.

## Convenções
- Nomes de arquivos, funções e variáveis em inglês; comentários em PT-BR.
- Mensagens de commit em PT-BR, imperativo curto, **sem acento**.
- Nos meta/, na WO de **edições**, o Code atualiza o STATUS (rolante: só o agora) e **acrescenta** em DECISIONS (só cresce); curadoria que reescreve vem do chat (arquivo inteiro OU WO).
- Ao aplicar uma WO de `meta/workorders/`: ache cada âncora exatamente; se não achar, PARE e reporte. Não mexa fora das edições nomeadas. `git diff` antes do commit.
- WO de **conferência** (método C, «**Forma:** conferencia»): o chat já gravou tudo, STATUS e DECISIONS inclusive — você confere, gera o build (se houver), commita, empurra e relata, sem escrever em doc. A primeira linha dela diz por que ela se paga.
- **Ao fechar a tarefa, RELATE o trabalho** — o que fez, achados e desvios do que a tarefa pedia, arquivos tocados, resultado do build/validação e o commit. **Não** copie o bloco de fecho do `meta/CEREBRO.md`: aquele é da raia de planejamento, e trocar relatório por formulário perde o que só você viu.

## Quando eu pedir medição
- Eu leio a pasta com teto de contexto e de tempo por comando; você lê o repositório inteiro. Se eu pedir para **medir**, o pedido não tem âncora nem commit: não edite nada, não conserte nada, não sugira nada.
- Responda com o **número cru e o comando que o produziu**. Sem interpretação, sem recomendação — se você achar que o número indica um problema, diga o número primeiro e a suspeita depois, separada.
- Se o alvo estiver fora da raiz do repositório, isso depende de `permissions.additionalDirectories` no `.claude/settings.json` (a mesma chave do relatório em arquivo). Se a leitura for negada, DIGA — não estime.

## Push e relatório — nesta ordem, sempre
- **Verde** (build passou, ou WO só de doc com o `git diff` conferido) → `add`, `commit` e **`push`, sem perguntar.** Não peça permissão para o que já está decidido.
- **Vermelho** (build falhou, âncora não encontrada, `git diff` com arquivo fora do previsto) → **não commite e não empurre.** E **não pergunte em prosa** («posso dar push?») — pergunta escrita no meio do texto passa despercebida. Feche com o **menu de opções pela ferramenta `AskUserQuestion`**, saídas reais, a recomendada em primeiro e marcada `(Recomendado)`; sem a ferramenta, caia no menu numerado em texto e diga que caiu — ex.: `1) corrigir <o quê> e revalidar (recomendado)  2) reverter as edições  3) commitar local, sem push  4) empurrar assim mesmo`.
- **O relatório é o ÚLTIMO passo** — só depois de resolvido o push. Ele diz o que de fato aconteceu: empurrado (com o hash), não empurrado (com o motivo), ou aguardando a escolha do menu. **Relatório escrito antes da decisão conta metade da história** e vira mentira assim que o push sai; se a escolha chegar depois, **reescreva o relatório**, não deixe a versão velha valendo.

## Relatório em arquivo (sempre, sem pedir)
- Ao fechar QUALQUER tarefa (`/apply-wo` ou `/wrap`), grave o MESMO relatório também em `../AAMMDD-HHMM-code-fileview-<ato>-<alvo>.txt` — pasta-PAI do repo, fora do versionamento. **`<ato>`** = vocabulário FECHADO: `apply` · `wrap` · `probe` · `explore` — nada fora desta lista. **`<alvo>`** = a WO (`wo0001`) quando houver uma; senão, duas ou três palavras com hífen sobre o que foi feito (`scroll-por-aba`). Exemplo: `261110-2011-code-fileview-apply-wo0001.txt`. O nome existe para responder «qual relatório trata do quê» sem abrir nenhum deles.
- Exige `permissions.additionalDirectories` no `.claude/settings.json`. Se a escrita for negada, DIGA e siga — o relatório no chat continua sendo a entrega.
- **Para desligar:** apague esta seção. O relatório no chat não muda.

## Auditoria das instruções (depois de um update do kit)
- Depois de fundir um pacote do KCM, ou de trocar de modelo, rode `/doctor prompt-audit .` (também `/checkup prompt-audit`; Claude Code 2.1.283 ou mais novo). Ele lê este `CLAUDE.md`, as regras, as skills e os comandos, aponta instrução velha, referência a arquivo ou comando que não existe e contradição, e **propõe** a edição sem aplicar: a proposta vira WO como qualquer outra.
- Ele não lê o `meta/CEREBRO.md` nem o `meta/GUIA-DO-KIT.md`, que não são arquivos do Code: para esses, a rede continua sendo a varredura do merge.

## Config (modelo × esforço)
- WO com diff exato já validado → **Sonnet**, esforço proporcional (mecânico = baixo/médio).
- Tarefa com julgamento sem rede (refator multi-arquivo, WO que delega decisão) → **Opus**, esforço alto.
- Esforço proporcional à ambiguidade; `/effort low` para o trivial.
