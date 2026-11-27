# Etapa 1 · Auditoria — Jornada do Cliente | Radar Contplan

Data: 25/11/2026 · Escopo: diagnóstico. **Nenhuma tela foi reestruturada nesta etapa.** A única mudança no HTML foi o visual do menu lateral, pedido à parte em 25/11 (ver seção 12).

Legenda usada em todo o documento:
- **Existe no Radar**: visto no Radar real (24 e 25/11/2026).
- **Proposta**: ajuste ou funcionalidade nova, ainda sem aprovação da Vanessa ou da TI.
- **Simulado no HTML**: funciona só na demonstração (dado fictício, sem integração).
- **A validar**: depende de decisão; não foi inventada regra.

---

## 1. Materiais lidos

| Material | Situação | Observação |
|---|---|---|
| `CLAUDE.md` (raiz) | Lido | Versão atual. A cópia que veio no zip (`Jornada_prompts.zip`) é mais antiga. |
| `referencias/contexto.md` | Lido | Pedido original. Fala em "carteira" (hoje "Dashboard"). |
| `referencias/descobertas-radar.md` = `prompts/PROMPT_DESCOBERTAS_RADAR.md` | Lido | **Arquivos idênticos.** |
| `referencias/cadastro-acessos.md` = `prompts/PROMPT_CADASTRO_ACESSOS.md` | Lido | **Arquivos idênticos.** |
| `referencias/cartao-comercial.md` = `prompts/PROMPT_CARTAO_COMERCIAL.md` | Lido | **Arquivos idênticos.** Traz a renomeação "Carteira → Jornada dos Clientes", depois substituída por "Dashboard". |
| `referencias/processo-operacoes.md` | Lido | Relato da Maria (Operações), 25/11. |
| `referencias/SUGESTOES_ONBOARDING_CS.md` | Lido | Pesquisa de mercado. Números são de SaaS, não da Contplan. |
| `referencias/como-fazer-um-distrato.md` | Lido | Guia do distrato (modelos 1 a 5, prazos, registro do motivo). |
| `prompts/PROMPT_INICIAL.md` | Lido | Etapas 1 e 2 do início do projeto. |
| `prompts/PROMPT_FLUXO_REAL.md` | Lido | Fluxo da Maria. **Declara que prevalece** sobre HTML e CLAUDE.md. |
| `prompts/PROMPT_OFFBOARDING_E_REVISOES.md` | Lido | A seção 2 (Painel de Revisões) foi **anulada** pelo prompt seguinte. |
| `prompts/PROMPT_REVISOES_CONFIRMACOES.md` | Lido | Substitui a seção 2 acima. |
| `prompts/PROMPT_OFFBOARDING_SKILLS.md` | Lido | Skills Preencher saída e Gerar distrato. |
| `prompts/PROMPT_REORGANIZAR_ONBOARDING.md` | Lido | 4 blocos e 6 marcos da ficha. |
| `prompts/PROMPT_REVISAO_GERAL.md` | Lido | Módulos do Radar que a Jornada deve usar. |
| `prompts/PROMPT_SUCESSO_DO_CLIENTE_E_DIARIO.md` | Lido | Índice SC, alertas, Diário para todos. |
| `prompts/PROMPT_ABAS_ONBOARDING_E_DIARIO.md` | Lido | Fluxo, Cascata, Etapas, Grupos, Atividades e Diário reais. |
| `referencias/Jornada_do_Cliente.html` | Lido | Versão inicial (ponto de partida). |
| `referencias/painel-offboarding.html` | Lido em rodada anterior | Fonte do Offboarding atual. |
| `referencias/formulario-acessos.html` | Lido em rodada anterior | Seu desenho do Cadastro de Acessos, reaproveitado na visão do cliente. |
| Código atual (`index.html`, `css/`, 20 arquivos `js/`, `tests/roteiro.js`) | Lido e testado | 7.578 linhas. Roteiro automático: 129 verificações OK, 0 erros. |
| Imagem do "Dashboard Operacional" (25/11) | Vista | Mockup conceitual, não é tela do Radar. |
| Imagem do menu lateral (25/11) | Vista | Aplicada ao visual do menu (seção 12). |

**Arquivos citados e onde estão (atualizado em 27/11):** o print escuro do Mapa está em `referencias/imagens/print-mapa-inclusao-escuro.png`, com a coluna de empresas desfocada. O `prototipo_radar_jornada_revisoes_v2.html` está em `referencias/originais/`. As versões anteriores do `CLAUDE.md` estão em `referencias/historico-claude/`. Os pedidos feitos pelo chat estão em `referencias/conversa/PEDIDOS_NO_CHAT.md`. **Ainda não recebidos:** `Fluxo_do_Cadastro_de_Acessos.html`, `CHECKLIST_PERMISSOES_DE_ACESSO.xlsx`, `Fluxo_Atual_de_Offboarding.html`, `organizacao_revisoes_01-10-2026.html` e o **"arquivo do fluxo"** prometido em `processo-operacoes.md` e `PROMPT_FLUXO_REAL.md`. As pastas `referencias/radar-prints/` e `referencias/api/` estão vazias. O índice completo está em `referencias/LEIA-ME.md`.

---

## 2. Inventário: o que a demonstração tem hoje

12 atalhos no menu, 1 tela oculta (Skills) e cerca de 30 janelas e painéis laterais.

| Tela | Abas / partes | Origem da regra | Natureza |
|---|---|---|---|
| **Dashboard** | 6 indicadores, bloco Hoje, Exigem atenção, Empresas por etapa, Entradas por mês, Saúde dos clientes, Roteiro da Vanessa, lista com 8 filtros | contexto, Sugestões, Offboarding (Hoje) | Proposta (o Radar não tem esta tela) |
| **CRM Comercial** | Tela de acesso restrito | contexto | Bloqueado de propósito |
| **Onboarding** | Dashboard · Implantações · Revisões · Fluxo · Cascata · Etapas · Grupos · Atividades | Radar real + propostas | Misto |
| ↳ Ficha (Checklist de Implantação) | Cabeçalho, 6 marcos, cadastro, reunião, treinamento, acessos, transição, acompanhamento, Progresso Geral por marco, etapa ou data, histórico | Radar real + Reorganizar | Misto |
| ↳ Cartão do Comercial | 6 blocos, 4 tipos de cartão, problemas destacados | Radar real + Cartão | Existe, com ajustes propostos |
| **Formulários recebidos** | Questionários e Checklists de Permissões recebidos, notificações, visão do cliente | Cadastro de Acessos + pedido seu | Proposta |
| **Minhas confirmações** | Caixa do gestor | Revisões | Proposta |
| **Mapa de Inclusão** | Lista, painel de Aceites, ficha Revisar mapa (8 seções) | Radar real | Existe, com Sallin e Intranet propostos |
| **Transição contábil** | Painel · Processos · Solicitações · Agenda · Histórico; detalhe; Nova Transição | Radar real (Processos) + Offboarding | Misto |
| **Acompanhamento** | Jornada da empresa (ciclos), registro por setor, decisão encerrar/estender, Passagem de bastão | contexto + Revisões | Proposta |
| **Diário do Cliente** | Registro (Lista/Kanban) · Análise | Radar real + propostas | Existe, com fluxo proposto |
| **Offboarding** | Visão geral · Saídas · Kanban · Pendências; Cartão de Saída com 7 marcos, skills, distrato em A4 | Painel de offboarding + Skills | Proposta (o Radar só tem a Transição de Saída) |
| **Especificação** | 12 abas (Permissões, Ações, Dados, Decisões, Aceite, Campos do CRM, Checklist de Permissões, Revisões, Módulos, Skills, Ajustes, A validar) | todas | Documentação |
| **Fluxograma** | Diagramas Mermaid | contexto | Documentação **desatualizada** |
| Skills (oculta) | Catálogo com setor Sucesso do Cliente | Revisão geral | Existe no Radar, com skills novas propostas |

Contagem nas telas (1440 px, Playwright):

| Tela | Cartões | Indicadores | Botões | Filtros | Textos explicativos longos | Altura |
|---|---|---|---|---|---|---|
| Dashboard | 11 | 6 | 137 | 10 | 5 | **8.367 px** |
| Onboarding (Implantações) | 1 | 0 | 141 | 6 | 1 | 3.241 px |
| Ficha da Empresa Teste | 4 | 0 | 84 | 30 | 4 | 2.684 px |
| Diário | 6 | 5 | 40 | 3 | **9** | 2.556 px |
| Offboarding | 12 | 8 | 11 | 0 | 4 | 1.773 px |
| Acompanhamento | 6 | 0 | 23 | 9 | 4 | 2.895 px |
| Fluxograma | 0 | 0 | 7 | 0 | 1 | **9.120 px** |

O Dashboard tem a altura de oito telas e mistura rotina (Hoje, Exigem atenção), análise (Entradas por mês, Saúde) e roteiro de teste. É o caso mais claro de excesso.

---

## 3. Duplicidades na demonstração

| # | O que se repete | Onde | Efeito | Encaminhamento sugerido (Etapa 4) |
|---|---|---|---|---|
| D1 | **Dois "Dashboards"** | Dashboard (menu) e Onboarding › Dashboard | Dois painéis com indicadores parecidos (pendentes, atenção, tempo de cadastro). | Manter o do Onboarding como no Radar; o geral vira **Dashboard Operacional** (só rotina). Análise vai para **Indicadores**. |
| D2 | **Três listas de "quem precisa de atenção"** | Bloco Hoje, cartão Exigem atenção e Saúde dos clientes (todos no Dashboard) | Mesma empresa aparece três vezes com motivos parecidos. | Uma fila de trabalho (Hoje + atenção) no Operacional. Saúde vai para Indicadores e para a ficha. |
| D3 | **Revisões em dois lugares** | Onboarding › Revisões (quadro) e atalho Acompanhamento (ciclos da empresa) | Duas entradas para o mesmo registro de revisão. | Um módulo Acompanhamento com visão "por empresa" e "por revisão". |
| D4 | **Acessos em três lugares** | Ficha (bloco Acessos), Formulários recebidos e Especificação › Checklist de Permissões | A ficha e Formulários mostram e editam o mesmo registro. | Formulários = caixa de entrada; ação fica na ficha. Já gravam no mesmo estado, então é só de navegação. |
| D5 | **Transição com painel próprio** | Transição contábil › Painel e Agenda (cobrança diária) e bloco Hoje | A cobrança diária aparece no Hoje e na Agenda da Transição. | Hoje lê da Agenda. Manter só uma lista de cobrança. |
| D6 | **Offboarding com quatro visões** | Visão geral, Saídas, Kanban, Pendências | Visão geral e Pendências têm números repetidos. | Uma lista com modo Lista/Kanban e filtro de pendência. |
| D7 | **Explicações dentro das telas operacionais** | Roteiro da Vanessa, notas "Pra TI", subtítulos longos (9 no Diário) | Tira espaço do trabalho. | Roteiro → Documentação do projeto › Roteiro de testes. Textos → Especificação. |
| D8 | **Mesmo dado em vários lugares** (já apontado no Radar) | Último balancete: Backoffice, Implantação CS, Nova Transição e Cartão | Já tratado: o item vem da Transição. | Manter. |
| D9 | **Boas-vindas, transição, mapa e acessos** como tarefa e como módulo | Checklist do Radar | Já tratado: as tarefas leem o status do módulo. | Manter. |
| D10 | **Arquivos de referência duplicados** | 3 pares idênticos em `referencias/` e `referencias/prompts/` | Risco de editar um e não o outro. | Etapa 2: manter um só, com nota de origem. |

---

## 4. Contradições entre documentos

| # | Tema | Documento A | Documento B | Qual vale hoje | Situação na demonstração |
|---|---|---|---|---|---|
| C1 | Data da 1ª revisão | CLAUDE.md e contexto: **30 dias da empresa na Contplan** | Fluxo real e processo de Operações: **por competência de processamento** (entrada em dez/26 → fim de jan/27 ou início de fev/27) | **Competência** (Fluxo real prevalece; você aprovou) | Telas usam competência. **Especificação (2 trechos) e Fluxograma (2 trechos) ainda dizem "30 dias"**: corrigir. |
| C2 | Critério das revisões | Sugestões/Reorganizar: Revisão 1 = 30 dias, 2 = 60, 3 = 90 | Competência (C1) | Competência para a data; critérios 1/2/3 mantidos como conteúdo | Mantido assim por decisão sua. |
| C3 | Smart tem revisões? | CLAUDE.md: três revisões para todos | Fluxo real: Smart tem acompanhamento **simples, sem reuniões** | Fluxo real | Implementado (Smart com acompanhamento simples). |
| C4 | Ordem mapa × transição | Versão inicial: transição depois do mapa | Fluxo real: transição **começa durante a espera de 1 dia do mapa** | Fluxo real | Marcos 2 e 5 em paralelo. |
| C5 | Dono do Backoffice | Radar real: grupo Backoffice com setor **Sucesso do cliente** | Proposta: **Operações** | Proposta, **A validar** com a TI | Mostrado como Operações, com nota. |
| C6 | Distrato por empresa ou por grupo | PROMPT_OFFBOARDING: "um distrato por empresa que sai" | Guia do distrato + sua correção: **um distrato por grupo**, com as empresas listadas | **Por grupo** | Implementado por grupo. O prompt antigo continua dizendo o contrário. |
| C7 | Modelos de distrato | PROMPT_OFFBOARDING: **3 modelos** | Guia: **Modelos 1, 1 PF, 1 + 4.4, 2, 3, 4 e 5** | Guia | Implementado pelo guia. |
| C8 | Multa sem aviso prévio | PROMPT_OFFBOARDING: "multa negociada de 1 honorário" | Sua resposta: multa está **no contrato**, e a Vanessa pode dispensar | Contrato + decisão da Vanessa | Implementado como decisão registrada. |
| C9 | Zani | PROMPT_OFFBOARDING: "tratamento específico" | Sua resposta: **mesmo Modelo 1, sem aviso prévio** (não há contrato) | Sua resposta | Implementado. |
| C10 | Nome da tela principal | contexto: "carteira" · Cartão: "Jornada dos Clientes" | Pedido de 25/11: **Dashboard** · Proposta nova: **Dashboard Operacional** | "Dashboard" até a aprovação | **A decidir na Etapa 5.** |
| C11 | Nome da Transição | CLAUDE.md: "Documentos · Transição" | Seu pedido: "Transição contábil" · imagem do menu: "Transição Contábil" | "Transição contábil" | Já anotado no CLAUDE.md. Falta só definir a maiúscula. |
| C12 | Nome do formulário de acessos | "Cadastro de Acessos" (CLAUDE.md, prompt) | "Checklist de Permissões" (seu pedido posterior; nome que o cliente conhece) | "Checklist de Permissões" na tela | CLAUDE.md ainda usa "Cadastro de Acessos". Unificar. |
| C13 | Estados do formulário de acessos | CLAUDE.md: 6 estados, com "Link aberto" | Demonstração: 5 na barra (Link aberto como aviso, não estado) | A validar | Pequena diferença; registrar. |
| C14 | Envio das orientações de acesso | Cadastro de Acessos: um envio, com data e canal | Fluxo real: **um e-mail por usuário** | Fluxo real | Implementado por usuário. |
| C15 | Tareffa × Tarefa | CLAUDE.md e Radar: "Tareffa" | Fluxo real e PROMPT_OFFBOARDING: "Tarefa" | **A validar** (provável grafia: Tareffa) | O código usa as duas grafias (19 × "Tareffa", 3 × "Tarefa"). |
| C16 | Ciência × aprovação | Mapa: gestores **aprovam** | Mapa de Saída: gestores dão **ciência** (não autorizam) · Questionário: **ciência** · Revisões: **confirmação de agenda** | Os três significados são diferentes | O mesmo componente de aviso serve aos três, e cada aviso diz o que é. |
| C17 | Menu | CLAUDE.md: 10 atalhos com Especificação e Fluxograma no mesmo grupo | Proposta nova: grupos Jornada / Configurações / Documentação, com Clientes e Indicadores | **A decidir na Etapa 5** | Hoje: 12 atalhos num grupo só. |
| C18 | Visão de "Formulários recebidos" × "Minhas confirmações" | Menu de operação | São de perfis diferentes (Operações × gestor) | A decidir | Hoje os dois aparecem para todos. |

---

## 5. Regras: vigentes e substituídas

| Regra | Vigente | Substituída | Fonte da vigente |
|---|---|---|---|
| Data das revisões | Janela pela competência: últimos 5 dias úteis do mês de processamento até os 5 primeiros do seguinte | "30 dias da empresa na Contplan"; "30/60/90 dias corridos" | Fluxo real; aprovado por você |
| Duração da revisão | 45 min por sessão, configurável (A validar: total ou por setor) | — | Revisões |
| Minutos iniciais por setor | SC 10, DP 10, Fiscal 10, Contábil 15 (A validar) | Protótipo: SC 10, DP 30 | Sua aprovação |
| Gestor sem resposta | Alerta após 2 dias úteis (configurável) | "N dias" | Aprovado |
| Roteamento do mapa | Smart e filiais: direto aos gestores · Agile e Outsourcing: Sallin antes · Intranet depois | — | Fluxo real |
| Espera do mapa | 1 dia para os dados subirem | — | Fluxo real |
| Prazo de cadastro e mapa | 2 dias (úteis ou corridos: **A validar**) | — | contexto |
| Prazos de saída | Societário e Fiscal até a saída · DP +20 · Contábil +60 (cobrança interna −2) · Documentos do cliente 15 dias (60 em inadimplência) | Versão sem "documentos do cliente" | Guia do distrato |
| Última competência | Saída no último dia do mês → aquele mês; senão, o mês anterior (meio do mês: **A validar**) | — | Sua resposta |
| Athenas 3000 | Lembrete no último dia útil do mês de processamento da última competência | Registrar a saída na hora | Offboarding (proposta) |
| Encerramento definitivo | 12/(ano da saída + 1) | — | Offboarding |
| Distrato | Um por grupo; modelo pelo guia (M1, M1 PF, M1 + 4.4, M2 ≥ aviso, M3 < aviso, M4 inadimplência, M5 aditivo) | "Um por empresa", "3 modelos", "multa de 1 honorário" | Guia + suas respostas |
| Acompanhamento | Agile e Outsourcing: 3 revisões em reunião · Smart: simples | "3 revisões para todos" | Fluxo real |
| Passagem de bastão | Ao concluir o 3º ciclo e decidir encerrar → carteira ativa e Índice SC | — | Revisões + SC |
| Semáforo do onboarding | Pesos e faixas (≥ 7 Bom, 5 a 6,9 Atenção, < 5 Crítico) | — | **Proposta, A validar com a Vanessa** |
| Diário | Para todos, com autoria; Aberta → Em tratativa → Em acompanhamento → Resolvida | — | SC e Diário |

---

## 6. Funcionalidades por origem

**Existem no Radar e a demonstração reproduz:** Mapa de Inclusão (lista, Aceites, ficha), Onboarding (Dashboard, Implantações, Fluxo, Cascata, Etapas, Grupos, Atividades), Checklist de Implantação com data âncora, Cartão do Comercial (painel ⓘ), Documentos › Transição (Processos, detalhe, Nova Transição), Diário do Cliente (Registro, Análise), Skills, Usuários Portal Cliente, Contatos, Distribuição de Lucros, NPS, Processos (POPs), Churn, Sucesso do Cliente (Índice SC, alertas).

**Existem no Radar e a demonstração propõe melhorar:** prazo por etapa (hoje tudo na âncora), N/A fora do progresso, etapa e grupo sem nome repetido, catálogo de atividades sem duplicata, Backoffice com Operações, tarefas que leem o status dos módulos (mapa, transição, boas-vindas, acessos), Fiscal agrupado em "Análise SPED", transição contábil numa tarefa só, Cartão com campos obrigatórios e herança de filial.

**Precisam ser desenvolvidas (não existem no Radar):** Dashboard com próxima ação e "quem está com a bola", Checklist de Permissões por link (6 rotas e 4 tabelas sugeridas), treinamento com data, aviso de ciência ao gestor, revisões com sessões e confirmações, Minhas confirmações, Cartão de Saída e Offboarding com marcos, skills Preencher saída, Gerar distrato e Resumir ata, semáforo do onboarding, bloco Hoje, Athenas 3000 por competência, exportação da saída, **Indicadores** (seção 9).

---

## 7. Real × simulado no HTML

Tudo roda no navegador com dados fictícios. **Nada é enviado.** Pontos que na tela parecem integração, mas são simulação:

| Na demonstração | O que acontece de verdade | Classificação |
|---|---|---|
| Confirmar no Radar (consulta CNPJ, falha e nova tentativa) | Resultado fixo | Simulado |
| Skill Preencher saída (cadastro, Receita, Contatos, divergência) | Exemplos fixos | Simulado · Receita **sem validação** |
| Skill Gerar distrato | Monta o A4 com o texto dos modelos do guia | Simulado (texto real do guia, dados fictícios) |
| Resumir ata | Texto fixo | Simulado |
| Envio ao Idea Signer, e-mails, WhatsApp, convite de reunião | Só registra no histórico | Simulado |
| Link do Checklist de Permissões e protocolo `ACE-2026-…` | Gerados no navegador, sem token real | Simulado |
| Criação de usuários no Portal do Cliente | Lista fictícia | Simulado |
| Índice SC, Risco IA, alertas | Valores fixos de exemplo | Simulado (fórmula real desconhecida) |
| NPS, Distribuição de Lucros, Contatos, Churn | Dados fictícios ligados à empresa | Simulado |
| Baixa em Intranet, Tareffa, Athenas 3000, Agidesk | Marcação manual com data | Simulado (processo manual hoje) |
| "Exportar PDF" e distrato | Impressão do navegador | Real (no navegador) |
| Exportar CSV da saída | Gera o arquivo | Real (no navegador) |

**Ponto de atenção:** algumas telas mostram resultado de skill e de envio sem rótulo de "simulação". A Etapa 6 deve acrescentar um selo discreto ("Simulado na demonstração"), para a TI não tomar como pronto.

---

## 8. Integrações e dependências

| Sistema | Uso na jornada | Classificação |
|---|---|---|
| **Athenas** (ERP / cadastro) | Cadastro da empresa, dados do mapa, dados do cartão de saída | **Existente e confirmada** (o mapa mostra selo ATHENAS; o Radar sincroniza com o Athenas 3000) |
| **Athenas 3000** | Data de saída que inativa a empresa no Radar | **Existente e confirmada** (o gargalo foi relatado) · regra por competência: **Dependente de desenvolvimento** |
| **CRM Comercial → Radar** | Cartão do Comercial | **Existente e confirmada** (painel ⓘ) · campos obrigatórios e retorno ao Comercial: **Dependente de desenvolvimento** |
| **Agidesk** | Cadastro da empresa, ATD, comunicação de saída, Mapa de Saída | **Processo manual** · API: **Possível, não validada** |
| **Tareffa** | Cadastro da empresa, situação "Em processo de rescisão" | **Processo manual** · API: **Possível, não validada** |
| **Idea Signer** | Assinatura do distrato | **Processo manual** · API: **Possível, não validada** |
| **Intranet** | Publicação do mapa e registro da saída | **Processo manual** · integração: **Possível, não validada** |
| **E-mail** (Outlook/Teams?) | Transição, orientações de acesso, convite de revisão | **Processo manual** · envio pelo Radar: **Dependente de desenvolvimento** · consulta de agenda: **Dependente de autorização** |
| **Receita Federal** | Validar razão social, endereço e sócios na saída | **Possível, não validada** (fonte não definida; CPF vem mascarado) |
| **Portal do Cliente / Usuários Portal Cliente** | Destino do Checklist de Permissões | Módulo **existente**; criação automática: **Dependente de desenvolvimento** |
| **API do Radar** | Base de tudo | **Existente**, mas **ninguém da demonstração teve acesso**; nomes de rotas e tabelas são sugestão |

---

## 9. Dashboard Operacional × Indicadores

### 9.1 O que existe hoje

- **Na demonstração:** o Dashboard junta rotina e análise. Só há dois elementos analíticos: "Entradas por mês e situação" (conta empresas pela data de entrada) e "Empresas por etapa". O Diário tem a aba Análise (por mês, setor e cliente) e o Offboarding mostra motivos de saída. Não há filtro de período, não há exportação Excel (só CSV no Offboarding) e não há relação clicável por indicador.
- **No Radar (visto):** Onboarding › Dashboard (Implantações, Pendentes, Em andamento, Concluídas, Progresso, Tempo médio), Churn por competência, Sucesso do Cliente (Índice SC), Diário › Análise, NPS. **Fórmulas e critérios de contagem desses painéis não foram conferidos.**

### 9.2 Separação proposta

| | Dashboard Operacional | Indicadores |
|---|---|---|
| Pergunta | O que eu faço hoje? | O que aconteceu no período? |
| Conteúdo | Pendências, vencimentos, próximas ações, confirmações, bloqueados, aguardando cliente × Contplan | Entregas, entradas, saídas, saldo, motivos, churn, retenção, tempos, gargalos |
| Data de referência | Prazo da próxima ação | **Data de realização ou conclusão de cada atividade** |
| Filtros | Responsável, célula, situação | Período, célula, empresa, grupo econômico, regime, responsável, setor |
| Saída | Abrir a ficha | Relação de empresas clicável + **exportar Excel** |

### 9.3 Entregas operacionais no período (seu pedido de 25/11)

Cada indicador conta pela data em que a atividade foi feita, não pela data de entrada da empresa. Abaixo, o que o estado da demonstração já guarda e o que falta:

| Indicador | Data que deve contar | O estado já guarda? | Unidade sugerida |
|---|---|---|---|
| Empresas implantadas | Conclusão da implantação | **Não**: hoje é derivado (acessos concluídos + boas-vindas), sem data | Empresa |
| Reuniões de boas-vindas realizadas | Data da reunião realizada | **Parcial**: há data agendada e um "realizada" sem data própria | Empresa |
| Treinamentos realizados | Data do treinamento realizado | **Parcial**: data agendada + "realizado" sem data própria (o histórico guarda só o texto) | Empresa |
| Formulários recebidos | Recebimento (questionário e Checklist de Permissões) | Sim (`receivedAt`) | Formulário, com visão por empresa |
| Acessos criados / orientações enviadas | Data de criação / de envio | Sim (`createdAt`, `guidedAt`) · por usuário: **não** | Empresa **e** usuário |
| Usuários cadastrados | Data de criação de cada usuário | **Não** (só a lista de usuários) | Usuário |
| Mapas aprovados | Aceite de todos os setores | Parcial (`mapAcceptedAt` só quando aprovado na tela) | Empresa (versão aprovada) |
| Revisões realizadas | Data da revisão realizada | Sim (`realizadaEm`) | Revisão, com visão por empresa |
| Transições concluídas | Conclusão da transição | **Parcial**: só no histórico do processo, sem campo próprio | Processo de transição |
| Distratos assinados | Assinatura | Sim (`etapas.assinado.em`) | Distrato (um por grupo) e empresas abrangidas |
| Entradas e saídas | Competência (Churn) | Entrada: data e competência · Saída: última competência | Empresa, por competência |

**Conclusão:** antes de construir a tela de Indicadores, o estado precisa gravar a data de conclusão de cada atividade (`concluidoEm`, `realizadaEm`, `assinadoEm`), com autor. No Radar isso significa ler do histórico ou log de cada módulo. Se algum módulo não guardar a data de conclusão, a TI precisa acrescentá-la. **Não é uma segunda base:** são os mesmos registros com a data do evento.

### 9.4 Critérios que precisam de validação antes da implementação

1. **Unidade de cada indicador:** empresa (CNPJ), matriz, grupo ou atividade. Proposta: indicador de empresa conta CNPJ distinto; de atividade conta eventos, com opção "ver por empresa".
2. **Matriz e filial:** filial conta como empresa implantada? (O Mapa e a Transição tratam filiais à parte; o Índice SC usa a matriz.)
3. **Grupo econômico:** distrato é um por grupo. "Distratos assinados" conta documentos ou empresas?
4. **Repetição no período:** atividade refeita (formulário reenviado após ajuste, mapa na versão 2, revisão extra) conta uma ou duas vezes?
5. **Período por data ou por competência:** entradas e saídas por competência (como o Churn do Radar) e entregas por data?
6. **Cancelados e N/A:** transição "Não se aplica" ou cancelada fica fora do total? Cliente retido sai da contagem de saídas?
7. **Churn e retenção:** fórmula (saídas ÷ base no início do período? por número de empresas ou por honorário?) e se usa a aba Churn existente.
8. **Tempo médio:** de que data até que data (ex.: cadastro = criação → Confirmar no Radar), dias úteis ou corridos, mediana ou média.
9. **Cruzamentos:** quais perguntas são prioritárias. Exemplos: implantação concluída sem acessos, treinamento realizado sem formulário, mapa aprovado sem boas-vindas, distrato assinado com entrega de setor pendente.
10. **Fórmulas que já existem no Radar** (Dashboard do Onboarding, Churn, Índice SC): conferir antes, para o mesmo número não sair diferente em dois lugares.
11. **Excel:** .xlsx com uma aba por indicador, ou a relação filtrada da tela?

---

## 10. Perfis (sem nomes fixos)

Os nomes de pessoas aparecem como **exemplo de quem ocupa o papel** na demonstração, não como regra:

| Hoje na demonstração | Papel configurável proposto |
|---|---|
| "Nicole" (conduz boas-vindas, gestora SC no cronograma) | Responsável de Sucesso do Cliente pela empresa |
| "Sallin" (valida mapa Agile/Outsourcing) | Validador do mapa por célula |
| "Vanessa" (valida saída, decide multa) | Aprovador da saída |
| Supervisores por célula e área (tabela `TEAM`) | Gestor de área por célula, vindo do cadastro de usuários |
| "Maria" / Operações | Responsável de Operações pela empresa |
| "Caio Reis" (persona da caixa de confirmações) | Usuário logado com perfil de gestor |

**Ponto encontrado:** a regra "Sucesso do Cliente = Nicole confirma automaticamente" (`gestorDe`) e o rótulo "Validação Vanessa" no marco 4 do Offboarding estão escritos com nome de pessoa. Na Etapa 6 passam para papel ("Gestão", "Sucesso do Cliente"), sem mudar o comportamento.

---

## 11. Decisões pendentes (consolidado)

**Já registradas como A validar na Especificação:** prazo de 2 dias (úteis ou corridos); filial também Agile/Outsourcing; reaprovação do mapa após ajuste; integração das tarefas 30/60 dias com as revisões; campos do CRM e quem vê dados comerciais; campos reais do detalhe da Transição; Backoffice CS × Operações; quem agenda o treinamento; 45 min total ou por setor; quem substitui o gestor; agenda pessoal; Teams ou Meet; Índice SC e Risco IA; quem trata os alertas; Diário (quem apaga); fonte do CPF e da Receita; API do Idea Signer, Agidesk, Intranet e Tareffa; quem arquiva o distrato; Athenas 3000; meio do mês na última competência; modelo Simplificado; "constituída pela Contplan = Sim".

**Novas desta auditoria:**
1. Menu: grupos Jornada / Configurações / Documentação e os itens novos (Clientes, Indicadores, "Dashboard Operacional").
2. Fases da jornada propostas (Contratação comercial → … → Offboarding) e "recursos" (Mapa, Transição, Formulários, Diário) que não são fases.
3. Ficha central do cliente com abas (Resumo, Implantação, Mapa, Transição, Formulários, Acompanhamento, Histórico, Offboarding): substitui a ficha atual de página longa?
4. Onboarding com 3 abas (Visão geral, Implantações, Configurações), com Fluxo e Cascata como modos de visualização. Isso se afasta das 7 abas do Radar real.
5. Central de confirmações única (aprovação do mapa, ciência do questionário, ciência da saída, confirmação de revisão), mantendo o significado de cada uma.
6. Critérios dos Indicadores (seção 9.4).
7. "Minhas confirmações" e "Formulários recebidos": aparecem para todos ou por perfil?
8. Grafia oficial: Tareffa ou Tarefa; "Transição contábil" ou "Transição Contábil".

---

## 12. Mudança feita nesta rodada: visual do menu lateral

Pedido em 25/11, com a imagem de referência. Só o formato dos elementos; **a estrutura do menu não mudou** (aguarda a Etapa 5).
- Marca: ícone de radar em lilás, "Radar" e subtítulo "Jornada do Cliente", com linha divisória.
- Grupo "Jornada do Cliente" num bloco arredondado em roxo mais claro, com ícone e setinha.
- Cada atalho com ícone de linha próprio. Item ativo com fundo e texto em salmão `#ffa276`.
- CRM Comercial com cadeado à direita (leitor de tela: "acesso restrito").
- Menu um pouco mais largo (276 px), para "Formulários recebidos" caber numa linha.
- Mantidos a busca "Buscar módulo…" e os Fixados, que existem no Radar real.
- Testado: claro, escuro e celular (390 px). Roteiro automático com 129 verificações OK e 0 erros, também no arquivo de publicação.

---

## 13. Próximo passo

Ao aprovar este diagnóstico, sigo para a **Etapa 2 (Consolidação)**: os documentos `01_ESCOPO.md` a `08_TESTES.md`, a pasta `Historico/` com os prompts originais intactos e `Referencias/` sem duplicatas. A Etapa 2 não altera telas. Só depois das Etapas 3 a 5 (arquitetura, comparação e sua validação) começo a mexer na estrutura do HTML.
