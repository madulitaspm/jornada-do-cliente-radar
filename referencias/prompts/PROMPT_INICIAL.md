# Prompt inicial para colar no Claude Code

Antes de colar: na pasta do projeto, crie `referencias/` e coloque nela o HTML atual (`Jornada_do_Cliente.html`), o texto de contexto (`contexto.md`) e o print escuro do Mapa de Inclusão (`print-mapa-inclusao.png`). Coloque o `CLAUDE.md` na raiz.

Se puder, crie também `referencias/radar-prints/` com prints das telas reais do Radar (Dashboard, Implantações, Ficha, Carteira, Mapa claro e escuro) e `referencias/api/` com exemplos de resposta da API. Não é obrigatório pra começar: o `CLAUDE.md` já traz as cores e fontes do Radar.

---

Leia o `CLAUDE.md`, o `referencias/contexto.md` e abra `referencias/Jornada_do_Cliente.html` e o print `referencias/print-mapa-inclusao.png`.

Esta é a continuação de um projeto existente, não um recomeço. Quero preservar o layout geral, o menu lateral e as interações que já funcionam.

**Etapa 1 (só diagnóstico, sem editar ainda):**
1. Abra o HTML atual no navegador com Playwright e clique pelas telas.
2. Compare com o `CLAUDE.md` e me entregue uma tabela curta: o que já está implementado, o que está parcial, o que falta.
3. Compare a tela do Mapa de Inclusão com o print e liste as diferenças de disposição de controles, colunas e cores.
4. Diga como o visual atual (roxo e laranja) difere dos tokens do Radar descritos no `CLAUDE.md` e como você pretende trocar.
5. Proponha a divisão em arquivos descrita no `CLAUDE.md`, sem mudar comportamento.

Pare aí e espere meu OK.

**Etapa 2 (depois do OK):**
1. Divida o HTML em arquivos sem mudar o comportamento. Troque o Mermaid e as fontes por versões que funcionem fora do ambiente do Claude. Confirme com um teste que tudo continua funcionando igual.
2. Aplique os tokens do Radar (tema claro e escuro, Manrope e Inter) em todo o HTML, com botão de alternar tema.
3. Refaça o Mapa de Inclusão conforme o print: lista, janela de Aceites e ficha de Revisar mapa. Teste com cliques e screenshots lado a lado com o print.
4. Pare e me mostre.

Nas etapas seguintes, siga a ordem de prioridade do `CLAUDE.md`, uma tela por vez. Em cada rodada, informe quais cliques e fluxos você testou, o que ainda depende da Vanessa ou da TI, e o que ficou de fora. Se algo não estiver claro no contexto, pergunte em vez de inventar a regra.
