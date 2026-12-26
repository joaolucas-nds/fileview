# ROADMAP.md — Plano Intencional de Evolução

> Médio e longo prazo vivem AQUI, não no STATUS.
> Estado: 🟢 concluída · 🟡 em curso/próxima · 🔵 futura · 🚫 descartada

---

## 🟢 F1 — MVP Viewers *(concluída — 2026-06-05)*
**Objetivo:** Ter pelo menos um viewer funcional para cada formato prioritário, rodando localmente.
**Critério de conclusão:** Conseguir abrir e visualizar MD, JSON, CSV e PDF sem erros críticos. Build passando.
- MD: preview (marked), WYSIWYG (Tiptap), fonte (textarea)
- JSON: árvore interativa com edição inline
- CSV: tabela com sort, filter, edit, add/delete row
- PDF: visualização por canvas (pdfjs-dist)
- Sidebar, tabs, drop global, modos por arquivo

---

## 🟡 F2 — Estabilidade + UX *(em curso)*
**Objetivo:** Corrigir todos os bugs conhecidos e tornar cada viewer mais polido para uso diário.
**Critério de conclusão:** Zero bugs em abertura/edição básica; UX adequada para uso real; deploy funcionando.
- [x] FIX-001: PDF Blob URL (AppContext + PdfViewer)
- [x] FIX-002: CSV editar via `__dataIdx` original
- [x] CSV: botão ✕ cancelar edição + botão limpar filtro
- [x] GitHub Pages: `base: './'` em vite.config.js (DEC-007)
- [x] Deploy automático via GitHub Actions (`.github/workflows/deploy.yml`) — confirmado funcionando em produção
- [x] JSON: modo Formulário — Cards, Tabs e Painel com sub-switcher
- [x] JSON: UX de tabelas grandes — truncamento, paginação, modal de detalhe (DEC-008)
- [x] JSON formulário: edição inline dos campos (Field, nos 3 layouts) — 2026-07-07.
- [x] JSON formulário: edição inline no RowDetailModal e nas células do ArrayTable — 2026-07-07 (sessão 2). Ver DEC-010.
- [x] CSV: Tab navigation entre células (confirm + mover) — 2026-07-07 (sessão 3).
- [ ] Busca Ctrl+F no SourceEditor (highlight de ocorrências)
- [ ] Tooltips customizados na toolbar do MD editor

---

## 🟡 F2b — Grade de dados *(em curso — DEC-013)*
**Objetivo:** uma grade compartilhada pelo CSV e pelos arrays de objetos do JSON, com o que a Mapoteca ensina (filtro por coluna, ordenar em níveis, agrupar) e uma vista de cards.
**Critério de conclusão:** as cinco fases conferidas na tela pelo dono.
- [x] Fase 1 — segurança: confirmar ao fechar com alteração, lixeira + Desfazer no CSV, «+ Linha» com filtro, 3º clique tira a ordem, formato do arquivo preservado (wo0006) — 0.1.10, conferida 7/7.
- [x] Fase 2 — base: `DataGrid` sobre TanStack Table v8, largura de coluna estável, célula selecionada com teclado, desfazer por arquivo — 2a 0.1.11 e 2b 0.1.12 conferidas; 2c (`ArrayTable` no `DataGrid`) 0.1.13 conferida 10/10 em 2026-11-30.
- [x] Fase 3 — filtro por coluna com facetas e chips; ordenação em níveis (Shift+clique) — DEC-015; 3a 0.1.14 e 3b 0.1.17, conferidas pelo dono em 2026-12-01 e 2026-12-02.
- [x] Fase 4 — agrupar (até 3 níveis) com totais — DEC-017; 0.1.18 (wo0020), conferida 14/14 pelo dono em 2026-12-26.
- [ ] Fase 5 — vista de cards para listas de objetos do JSON — DEC-020; 5a (toda lista vira tabela) publicada na 0.1.22 em 2026-12-26 (wo0024), falta a conferência na tela pelo dono; 5b (cards) na 0.1.23 (wo0025), escrita em 2026-12-26, idem.

---

## 🔵 F3 — Novos Formatos *(futuro, sem data)*
**Objetivo:** Expandir cobertura de formatos além dos originais.
- [ ] `.xlsx` via SheetJS (múltiplas sheets, leitura + escrita)
- [ ] `.docx` visualização via mammoth.js (read-only com boa fidelidade HTML)
- [ ] ~~PDF: anotações overlay (highlight, notas) via pdf-lib~~ — descartado em 2026-11-11 (DEC-012: PDF no visualizador nativo).
- [ ] Tema dark/light alternável (CSS vars já prontas; é só toggle de classe + localStorage)

---

## 🔵 F4 — Desktop App *(futuro, sem data)*
**Objetivo:** Versão instalável com integração nativa do SO.
- [ ] Empacotamento Electron ou Tauri (bundle menor)
- [ ] Abrir arquivos diretamente pelo sistema (sem drag-and-drop obrigatório)
- [ ] Associar extensões no SO (.md, .json abre com FileView)
- [ ] Salvar no disco diretamente (sem download)
- [ ] Histórico de arquivos recentes persistente

---

## 🚫 Itens descartados desta visão
- **Editar conteúdo de PDF** — impossível no browser sem SDK pago. Ver DEC-004.
- **Colaboração em tempo real** — fora do escopo; ferramenta local/individual.
- **Backend/servidor** — 100% client-side por decisão. Ver DEC-001.
