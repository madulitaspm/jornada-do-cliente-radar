# Pedidos e decisões feitos pelo chat

Registro do que a Maria Eduarda pediu ou decidiu **direto na conversa**, sem arquivo. Os arquivos que ela anexou estão em `referencias/` (ver `referencias/LEIA-ME.md`).

- **(texto original)**: copiado como foi escrito, sem correção.
- **(resumo)**: o texto completo não ficou guardado; o conteúdo foi aplicado no código, no `CLAUDE.md` e no `AUDITORIA_ETAPA1.md`.

> Para ter o texto completo dos pedidos longos (principalmente a "Reestruturação do projeto"), cole o original num arquivo `.md` e guarde nesta pasta.

---

## 24/11/2026

**Células** (texto original): "ok, pode seguir e publicar pra eu ver e sim às células são smart agile é outsourcing"

**Esqueleto** (texto original): "Agile ok ainda tem bastante coisa e processo mas quero visualizar oe squeleto dessa demontsração"

**Dashboard / carteira** (resumo): ideia de uma tela que mostre, por empresa, quem precisa agir, o que fazer e até quando. Deu origem ao Dashboard (antes "Carteira" e "Jornada dos Clientes").

**Cartão do Comercial** (texto original): "ok, pode seguir com o Cartão do Comercial" · "o cartão do crm comercial pode fica no centro da tela ao ibevs de na lateral?"

**Dados faltantes do Comercial** (resumo): quando o Comercial não passar uma informação importante para o cadastro, poder clicar e pedir a correção ao Comercial, reenviar, editar e incluir.

**Boas-vindas** (resumo): se a reunião de boas-vindas já veio agendada, seguir; se não, contatar o cliente para marcar. Mesma data na ficha, no cartão e no Dashboard.

**Treinamento das plataformas** (resumo): é um link novo a cada treinamento. O convite leva dicas (conexão boa, testar o fone antes etc.). Perguntou por onde enviar o convite confirmando a data do treinamento e o link de acesso.

**Painel de formulários e notificações** (resumo): pediu um painel de Formulários recebidos e avisos às pessoas responsáveis.

**Offboarding** (resumo): enviou o `painel-offboarding.html`, pediu o Offboarding e a Transição contábil, e: "Não faça de pessoa depender" (responsáveis são papéis, não nomes).

**Nome do formulário** (resumo): em Formulários recebidos, não é "Cadastro de Acessos", é **"Checklist de Permissões"**. Manter esse nome para não confundir.

**Follow-up de cobrança** (resumo): os itens entram com situações diferentes para acompanhar a última cobrança feita ao cliente.

**Histórico** (texto original): "o historico fica em cada empresa fica mais facil de localizar"

## 25/11/2026

**Processo de Operações** (resumo): relato completo do processo real, do contrato assinado ao offboarding. Organizado em `referencias/processo-operacoes.md`. Ela disse que enviaria o arquivo do fluxo (ainda não recebido).

**Respostas sobre o distrato** (resumo das respostas, com trechos originais):
1. Modelos: há modelos para Smart, Agile e Outsourcing, com e sem aviso prévio, e "um 4 que é para caso onde tem inadiplência".
2. Zani: "distrato é o mesmo mas enquanto um smart normla segeu o aviso prévio cleintes vindo do zani não tem aviso previo pq nem tem contrato".
3. Multa: "a clausula da parte da multa fica no contrato de prestação de serviços tá e depende as vezes o cleinte sái a venssa libera sem ter que pgara amulta".
4. a 9.: aprovou os padrões propostos.

**Grupo** (texto original, trecho): "(seguir o guia) não é por empresa não por grupo". Decisão: **um distrato por grupo**, com as empresas listadas.

**Dados da Contplan** (texto original, trecho): "os daods permanecm". Decisão: manter razão social, CNPJ e endereço da Contplan no distrato. Em 27/11: o CPF do sócio que assina passou a ser fictício, para salvar no GitHub.

**Última competência** (texto original): "Data de saída e última competência: cleintes que saem em 30/11 apartir de dezembro não respondemos a empresa mas em dezembro vamosfazer novembro"

**Renomear a tela** (texto original): "Renomeie a tela "Jornada dos Clientes" para "Dashboard" no menu lateral, no título, nos botões, nos textos da demonstração, na Especificação e no CLAUDE.md. O grupo do menu continua "Jornada do Cliente", com os atalhos: Dashboard, CRM Comercial, Onboarding, Mapa de Inclusão, Documentos · Transição, Acompanhamento, Diário do Cliente, Offboarding, Especificação, Fluxograma. Procure "Jornada dos Clientes" e "Carteira" em todo o código para não sobrar nenhuma ocorrência. Exceção: "carteira ativa" (fim do onboarding) é outro conceito."

**Visão do cliente** (texto original, com o anexo `Cadastro_de_Acessos.html`): "como esse painelque estmaos desenvolvendo é iuma demontrsção na parte dos formularios também precisamso eixar para visaulizar como o cliente vai receber o frmulario para preencher"

**Aprovações** (texto original): "Ok" (revisões, revisão geral, saúde e Diário) · "Ok" (plano C → B → A e os 7 padrões: competência no lugar de 30/60/90 com critérios; marco 5 em paralelo; configuração sem recálculo; significado de "Em acompanhamento"; lembrete do Athenas no último dia útil do mês de processamento; encerramento definitivo 12/(ano + 1); ordem C → B → A).

**Reestruturação do projeto — Jornada do Cliente | Radar Contplan** (resumo; texto longo, com 19 seções e uma imagem do Dashboard Operacional):
- Abordagem multidisciplinar (arquitetura, processos, produto, UX/UI, desenvolvimento, operação/CS).
- 7 etapas obrigatórias: 1 Auditoria · 2 Consolidação (documentos `01_ESCOPO.md` a `08_TESTES.md`, `Historico/`, `Referencias/`, preservando os originais) · 3 Arquitetura da informação · 4 Comparação (Mantido, Movido, Agrupado, Simplificado, Integrado, Desenvolvido, Submetido à aprovação) · 5 Validação (apresentar decisões e esperar aprovação) · 6 Implementação incremental · 7 Testes.
- Trechos originais: "Não comece alterando o HTML." · "Leia integralmente esses materiais antes de realizar qualquer alteração." · "Não invente regras de negócio para preencher informações ausentes." · "Não fixe nomes de colaboradores diretamente nas regras do sistema." · "Não simule uma integração como se estivesse funcionando em produção." · "Preserve os arquivos originais. Não descarte informações anteriores" · "Considere as sugestões deste prompt como propostas de reestruturação, e não como regras de negócio definitivamente aprovadas."
- Premissas (originais): "Não reconstruir o projeto do zero. Não excluir funcionalidades sem apresentar justificativa. Preservar a identidade visual do Radar. Preservar as funcionalidades existentes no Radar. Não criar cadastros paralelos. Não duplicar registros. Não confundir uma funcionalidade com uma etapa da jornada. Separar execução operacional de configurações administrativas. Separar documentação técnica da interface operacional. Diferenciar funcionalidades reais de funcionalidades simuladas no HTML. Identificar contradições entre documentos. Identificar decisões que ainda dependem de aprovação. Não considerar integrações como disponíveis sem evidências. Manter as regras específicas das células Smart, Agile e Outsourcing."
- Menu proposto (para avaliar): **Jornada do Cliente** (Dashboard, Clientes, Onboarding, Formulários recebidos, Mapa de Inclusão, Transição Contábil, Acompanhamento, Offboarding, Indicadores) · **Configurações** (Modelos de implantação, Etapas e atividades, Grupos e responsáveis, Regras e prazos, Permissões) · **Documentação do projeto** (Fluxograma, Especificação técnica, Roteiro de testes).
- Fases propostas (a validar): Contratação comercial, Entrada do cliente, Implantação, Boas-vindas, Treinamento e liberação dos acessos, Acompanhamento inicial, Passagem de bastão, Relacionamento contínuo, Offboarding. Mapa, Transição, Formulários e Diário são recursos, não fases.
- Ficha central do cliente (Resumo, Implantação, Mapa, Transição, Formulários, Acompanhamento, Histórico, Offboarding), trabalho por atividade e por cliente sobre os mesmos registros.
- Onboarding simplificado (Visão geral, Implantações, Configurações; Fluxo e Cascata como modos de visualização).
- Central de confirmações reaproveitando componentes, sem misturar significados (ciência ≠ aprovação). Diário transversal.
- Perfis configuráveis (Operações, Sucesso do Cliente, Gestores, Comercial, Gestão, demais), sem nomes fixos.
- Integrações classificadas: Existente e confirmada · Possível, não validada · Dependente de desenvolvimento · Dependente de autorização · Processo manual (Athenas, Agidesk, Tareffa, Idea Signer, Intranet, E-mail).
- UX: uma ação principal por tela, filtros recolhíveis, menos cartões e cores, sem textos explicativos longos nas telas operacionais.
- **Dashboard Operacional × Indicadores**: o Operacional é o trabalho do dia (pendências, vencimentos, próximas ações, confirmações, bloqueados). Indicadores é analítico: período, filtros por célula, empresa, grupo, regime, setor e responsável; categorias Visão geral, Movimentação da carteira, Onboarding e implantação, Transição Contábil, Sucesso do Cliente, Offboarding; entradas, saídas, saldo, motivos, churn, retenção, tempos, gargalos; drill-down até as empresas; mesmas fontes de dados. Trecho original: "Antes da implementação, valide as fórmulas, os critérios de contabilização e as funcionalidades analíticas que já existem no Radar." E: "Comece pela auditoria completa dos arquivos disponibilizados, sem modificar o HTML nesta primeira etapa."
- Imagem de referência: `referencias/imagens/dashboard-operacional-conceito.webp`.

**Indicadores** (texto original):

A área de Indicadores não deverá se limitar à movimentação da carteira de clientes, como entradas, saídas e churn.

Deverá também permitir a análise de todas as entregas operacionais realizadas dentro do período selecionado, incluindo empresas implantadas, treinamentos realizados, acessos enviados, usuários cadastrados, reuniões de boas-vindas, formulários recebidos, mapas aprovados, revisões realizadas, transições concluídas e distratos assinados.

Cada indicador deverá considerar a data correspondente à realização ou conclusão da respectiva atividade, independentemente da data de entrada da empresa na Contplan.

Todos os indicadores deverão ser clicáveis, permitindo consultar a relação detalhada das empresas que compõem aquele resultado.

Deverá ser possível cruzar informações, como identificar empresas que concluíram a implantação, mas ainda não receberam os acessos.

Os filtros deverão permitir análises por período, célula, empresa, grupo econômico, regime tributário, responsável e setor, conforme aplicável.

Deverá existir a possibilidade de exportação dos resultados em Excel.

As informações deverão ser extraídas dos registros operacionais e módulos existentes no Radar, sem necessidade de preenchimento manual de uma segunda base de indicadores.

Os critérios de contabilização deverão ser validados antes da implementação, evitando contar uma mesma empresa mais de uma vez quando o indicador representar quantidade de empresas, e não quantidade de atividades.

**Menu lateral** (texto original, com a imagem `referencias/imagens/menu-lateral-modelo.png`): "Gostaria que você aplicasse esse modelo de imagem de formato de elementos para dentro do nosso painel."

## 27/11/2026

**GitHub** (resumo): criar um repositório só para o projeto (`madulitaspm/jornada-do-cliente-radar`, privado) e salvar tudo nele. Escolha 1: trocar o CPF real do sócio por um fictício antes de enviar. Depois: "incluiu tudo por favor eu vou ter que utilizar outra conta para seguiru esse processo da demonstarção e eu não quero perder oq ue j´afizemos".
