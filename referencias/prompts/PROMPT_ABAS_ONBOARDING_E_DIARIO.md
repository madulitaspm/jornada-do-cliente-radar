Complemento com o que faltava ver no Radar real: as abas Fluxo, Cascata, Etapas, Grupos e Atividades do Onboarding de Clientes, e o Diário do Cliente. Vale para a demonstração "Jornada do Cliente". Dados fictícios; não copie nomes, CNPJs nem textos de registros reais.

## 1. As abas do Onboarding no HTML atual não são as do Radar
O HTML atual inventou o conteúdo de Fluxo e Cascata (fichas e barras de Gantt). No Radar elas são outra coisa. Refazer assim:

**Fluxo ("Fluxo de Atividades")**: tabela global de atividades de TODOS os clientes, não a sequência de etapas de uma empresa.
- Subtítulo: "Acompanhe todas as atividades de implantação de todos os clientes".
- Filtros "Todos os status" e "Todos os setores". Faixa "Campos disponíveis (arraste para agrupar)": Cliente, Setor, Célula, Grupo, Atividade, Status. Área "Arraste os campos aqui para agrupar as atividades".
- Colunas: Cliente (nome + CNPJ) · Setor / Célula · Grupo · Atividade · **Prazo** · Status (Pendente, Em andamento, Concluído, N/A) · Atualizado em · Log.
- Achado: a coluna Prazo vem vazia ("—") na maioria das linhas. Prazo não é preenchido hoje. Na demonstração, preencher o prazo e registrar na Especificação que é um ajuste proposto.

**Cascata ("Visão em Cascata")**: é uma MATRIZ de percentuais, não um gráfico de barras no tempo.
- Seletor de modelo: "Onboarding Padrão" e "Onboarding Operação Outsourcing".
- Linhas = empresas (nome + código). Colunas = as 7 etapas do modelo, com o setor responsável embaixo do nome: Backoffice (CS) · Boas Vindas (CS) · Implantação CS (CS) · Implantação DP (DP) · Implantação Fiscal (Fiscal) · Implantação Contábil (Contabilidade) · Fechamento (CS).
- Cada célula é o % da etapa (0% a 100%) ou "-" quando não se aplica. Os números batem com a ficha da empresa (ex.: Backoffice 67%, Boas Vindas 100%, Implantação CS 100%, demais 0%).
- Mostrar a Empresa Teste e as demais empresas fictícias da carteira, com a linha da Empresa Teste mudando conforme as ações da Vanessa.

**Etapas**: gestão dos MODELOS de onboarding.
- Botão "Novo Template" e três cartões de modelo, cada um com nome, descrição, selo Ativo/Inativo, número de etapas e botões Editar e Excluir:
  - **Onboarding Padrão**: "Para clientes que ainda não conhecem a Contplan", Ativo, 7 etapas.
  - **Onboarding Operação Outsourcing**: "Para clientes onde trabalhamos com o sistema do cliente", Ativo, 8 etapas (inclui Pré-Onboarding).
  - **Onboarding Simplificado**: "Para clientes que já conhecem a Contplan", **Inativo**, 5 etapas. Relevante para clientes antigos com gargalo; registrar como ponto de decisão.
- Abaixo, a tabela de etapas do modelo selecionado, com nome e descrição editáveis e botão "Nova Etapa": colunas Ordem · Nome · Responsável · Ativid. · Ativo (interruptor) · Ações (editar, excluir, arrastar para reordenar). Padrão: Backoffice 19 ativ., Boas Vindas 7, Implantação CS 10, Implantação DP 3, Implantação Fiscal 15 (resp. Fiscal), Implantação Contábil 9 (resp. Contabilidade), Fechamento 10.
- Observação a confirmar: o modelo soma 73 atividades, mas a ficha de uma empresa mostrou 44. Provável efeito de N/A e atividades condicionais; não afirmar na demonstração.

**Grupos**: filtro de Template (ex.: "Padrão · 16 grupos") e botão "Novo Grupo". Colunas: Ordem · Nome · Etapa · Setor · Célula · Ativo · Ações. Exemplos reais de grupos: Acompanhamento de Transição contábil (Fechamento), Reunião de Revisão (Fechamento), Análise do Mapa Inclusão CTB, FISCAL e DP (Boas Vindas), Elaboração do Book CTB, FISCAL e DP (Fechamento), Preenchimento de rejeitados e Implantação de saldos (Implantação Contábil), e um grupo com o mesmo nome de cada etapa (Backoffice, Boas Vindas, Implantação CS, DP, Fiscal, Contábil).
- Achado: o grupo **Backoffice tem setor "Sucesso do cliente"**. Confirma a pendência de TI: na proposta o Backoffice é de Operações.
- Achado: grupo com o mesmo nome da etapa é a repetição já listada (nível extra sem informação).

**Atividades**: filtro "Todos os grupos", botão "Nova Atividade", colunas Ordem · Atividade · Grupo · Ações.
- Achados: o catálogo tem a mesma atividade repetida entre modelos (ex.: "Treinamento das plataformas" três vezes no grupo Implantação CS, "Cadastrar Cliente no Athenas 3000" duas vezes) e quase tudo com Ordem 1, então a ordem não distingue nada.
- Já existe a atividade **"Treinamento das plataformas"** no grupo Implantação CS. É o gancho do treinamento no checklist; ligar a data do treinamento (ver o prompt do Cadastro de Acessos) a essa atividade em vez de criar outra.
- Outros grupos vistos: Pré-Onboarding ("Coleta do Questionário inicial", "Recebimento do certificado digital"), Athenas, Procurações, Dados de funcionários, Históricos, Folhas de anos anteriores, Folha mês anterior (grupos de DP), Validação de processos internos ("Agenda do Tareffa"), Documentação.
- Na demonstração, mostrar estas três telas de configuração enxutas, com o catálogo sem duplicata, e registrar a duplicação na Especificação.

## 2. Diário do Cliente (reproduzir o do Radar)
Módulo próprio em `/diario-cliente`, fora do Onboarding.
- Título "Diário do Cliente" e subtítulo "Reclamações, reuniões, ligações, mensagens e evidências — todo contato com o cliente num só lugar". Abas **Registro** e **Análise**.
- Faixa de indicadores: EM ABERTO · EM TRATATIVA · EM ACOMPANHAMENTO · RESOLVIDAS (MÊS) · CATEGORIA TOP (com "n no período").
- Barra de controles: filtro de período, "Todos", "Todas", botão "Filtros", alternância **Lista / Kanban**, botão **Novo registro**.
- Chips de setor com contagem: Todos, DP, Fiscal, Contábil, Sucesso do cliente, Societário, Financeiro / Limpeza, RH, TI, Comercial, Direção, Inovação, Integração, Reforma Tributária. Chips de célula: Outsourcing, Ágile, Smart, Apoio. Nota: "A soma pode ser maior que o total: um registro pode ter mais de um setor/célula."
- Lista agrupada por **HOJE / ONTEM / SEMANA PASSADA**. Cada registro: nome da empresa + CNPJ, título, linha de metadados "Tipo · Setor · Categoria · Prioridade · Canal" (tipos: Reclamação, Evidência, Reunião, Outro, além de Ligação e Mensagem; canais: E-mail, WhatsApp, Portal, Reunião; marcador de humor opcional, ex.: cliente bravo), status ("Aberta"), data dd/mm e responsável.
- Na demonstração: Novo registro vinculado à Empresa Teste, com tipo, setores, categoria, prioridade, canal, descrição e anexo. O registro entra como Aberta, vai para "Em tratativa" quando Operações assume, depois "Resolvida" com o retorno visível para a Nicole (mesmo fluxo do texto de contexto). Filtro por cliente quando aberto pela ficha. Aba Análise com contagem por mês, setor e cliente e o filtro "clientes sem contato".

## O que fazer agora
Etapa 1, sem editar nada: diga (a) quais telas e abas do HTML atual precisam ser refeitas por causa deste prompt (Fluxo, Cascata, Etapas, Grupos, Atividades, Diário) e quais só ajustadas; (b) o que muda no estado (`state.js`) para guardar modelos, etapas, grupos, atividades e registros do Diário; (c) onde "Treinamento das plataformas" entra como atividade. Pare e espere meu OK.
