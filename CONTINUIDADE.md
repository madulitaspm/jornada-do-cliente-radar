# Continuidade do projeto (para retomar em outra conta)

Atualizado em 27/11/2026. Este arquivo resume onde o projeto parou, para continuar em outra conta do Claude sem perder nada.

## 1. Como ver a demonstração
- **Mais simples (recomendado):** baixe o repositório (GitHub › botão **Code** › **Download ZIP**), descompacte e dê dois cliques em `index.html`. Tem a aparência idêntica à de hoje (conferido pixel a pixel em 27/11, temas claro e escuro), funciona sem internet e desenha o Fluxograma.
- **Arquivo único** (`dist/jornada-do-cliente.html`): é o que se publica como artefato no Claude. Aberto por dois cliques, busca as fontes na internet e não desenha os diagramas do Fluxograma (no artefato, quem desenha é o próprio Claude).
- **Link do artefato da conta antiga:** https://claude.ai/artifact/13ZM36bRHctmN8Yp9pTWkk (versão 17). Ele é privado: a outra conta só abre se a conta antiga compartilhar pelo menu **Compartilhar** da página.
- **Estado salvo:** a demonstração guarda o andamento no navegador (`localStorage`, chave `jornada-estado-v6`). O botão de reiniciar no topo volta ao começo.

## 2. Como retomar com o Claude na nova conta
1. Conecte o GitHub na nova conta (claude.ai/connect-github). Se for outro usuário do GitHub, adicione-o como colaborador do repositório `madulitaspm/jornada-do-cliente-radar` (Settings › Collaborators).
2. Abra uma sessão do Claude Code com esse repositório selecionado.
3. Primeira mensagem sugerida:
   > Leia CLAUDE.md, CONTINUIDADE.md, AUDITORIA_ETAPA1.md e referencias/conversa/PEDIDOS_NO_CHAT.md. Estamos na reestruturação, Etapa 1 entregue. Continue a partir daí.
4. Para publicar a demonstração na nova conta, peça ao Claude: "gere `dist/jornada-do-cliente.html` com `python3 tools/build-publicacao.py` e publique como artefato, com a capacidade de downloads (exportação CSV)". Será um link novo.

## 3. Onde paramos
- **Demonstração:** completa do onboarding ao offboarding, com a Empresa Teste. Última mudança: menu lateral no formato da imagem `referencias/imagens/menu-lateral-modelo.png`. Roteiro automático: 129 verificações OK, 0 erros.
- **Reestruturação** (pedido de 25/11, ver `referencias/conversa/PEDIDOS_NO_CHAT.md`):
  - Etapa 1 · Auditoria: **entregue** em `AUDITORIA_ETAPA1.md`. **Aguarda aprovação da Maria Eduarda.**
  - Etapa 2 · Consolidação: próxima. Criar `01_ESCOPO.md` a `08_TESTES.md`, `Historico/` e `Referencias/` sem duplicatas. Não altera telas.
  - Etapas 3 a 5 (arquitetura, comparação, validação): antes de qualquer mudança de estrutura no HTML.
  - Etapas 6 e 7: implementação incremental e testes.
- **Indicadores:** requisitos completos em `PEDIDOS_NO_CHAT.md`. Antes da tela, o estado precisa guardar a data de conclusão de cada atividade, e os 11 critérios de contagem da auditoria (seção 9.4) precisam ser validados.

## 4. Pendências conhecidas
- Decisões da seção 11 da auditoria: menu em três grupos, ficha central com abas, Onboarding com 3 abas, central de confirmações, perfis, grafia Tareffa/Tarefa.
- A Especificação e o Fluxograma ainda dizem "1ª revisão aos 30 dias". A regra vigente é por competência. O Fluxograma está desatualizado no geral.
- Falta receber: o arquivo do fluxo de Operações, `Fluxo_do_Cadastro_de_Acessos.html`, `CHECKLIST_PERMISSOES_DE_ACESSO.xlsx`, `Fluxo_Atual_de_Offboarding.html`, `organizacao_revisoes_01-10-2026.html`, prints do Radar e exemplos da API.
- Texto completo da "Reestruturação do projeto": só o resumo está salvo. Colar o original em `referencias/conversa/`.

## 5. Combinados de trabalho que não estão em outro lugar
- Dados de clientes sempre fictícios. Nunca usar nomes de clientes reais, nem os do protótipo de revisões e dos modelos de distrato.
- Dados da Contplan no distrato: razão social, CNPJ e endereço reais. Nome do sócio que assina mantido, **CPF fictício** (`000.000.000-00`).
- Cada etapa com "Etapa 1 = diagnóstico, sem editar; esperar OK" antes de mexer.
- Depois de cada rodada: testar com `node tests/roteiro.js index.html <pasta>`, gerar o arquivo único, testar o arquivo único, publicar e informar o que foi testado, o que depende da Vanessa ou da TI e o que ficou de fora.
- Textos sempre em português do Brasil, simples e diretos.
