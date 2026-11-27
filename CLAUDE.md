# Jornada do Cliente · Contplan (demonstração para o Radar)

## O que é
Demonstração interativa em HTML para a Vanessa (gestora) percorrer a jornada de UMA empresa teste ("Empresa Teste Ltda"), do onboarding ao offboarding, clicar nas ações, ver o efeito nas telas seguintes e validar a proposta. Depois ela leva o painel à TI para implementação no Radar (sistema interno). Dados 100% fictícios. Nada é enviado a lugar nenhum.

Quem pede o trabalho: Maria Eduarda (Sucesso do Cliente). Idioma de tudo: português do Brasil.

## Retomada
Ao retomar o projeto (inclusive em outra conta), ler primeiro `CONTINUIDADE.md`, `AUDITORIA_ETAPA1.md` e `referencias/conversa/PEDIDOS_NO_CHAT.md`. O índice das referências está em `referencias/LEIA-ME.md`.

## Arquivos de referência (na pasta /referencias)
- `Jornada_do_Cliente.html`: versão atual. Ponto de partida. Preservar layout geral, menu lateral e interações que já funcionam.
- `contexto.md`: texto completo do pedido (regras de negócio). É a fonte da verdade.
- `print-mapa-inclusao.png`: print ESCURO do Mapa de Inclusão no Radar. Referência visual obrigatória da lista, das colunas e da posição dos controles. Se o arquivo não estiver na pasta, PARE e peça antes de mexer no visual do Mapa.
- `Fluxo_do_Cadastro_de_Acessos.html`: proposta já pronta do fluxo do formulário por link (raias Operação / Cliente / Radar, rotas da API, tabelas, regras de segurança, ordem de entrega). Fonte da verdade do fluxo de acessos.
- `CHECKLIST_PERMISSOES_DE_ACESSO.xlsx`: a planilha que o formulário substitui (um bloco por funcionário, repetido ~16 vezes). Fonte dos campos.
- Se existir o HTML do formulário do cliente (o Fluxo cita que "já está pronto"), colocar em `referencias/formulario-acessos.html` e reaproveitar.

## Visual: parecer o Radar (obrigatório)
O Radar (radarforadacurva.com.br) é um app shadcn/Tailwind. A demonstração deve usar os MESMOS tokens, e não a paleta roxa/laranja do HTML antigo. Trocar as variáveis CSS do HTML atual por estas (valores HSL do CSS real do Radar):

Fontes: **Manrope** (títulos, botões, campos) e **Inter** (texto corrido). Raio: 8 a 10 px. Sombras leves.

Tema claro:
- background `210 40% 96.1%` · foreground `222.2 47.4% 11.2%` · card `0 0% 100%`
- border e input `214.3 31.8% 78%` · muted-foreground `215.4 16.3% 46.9%`
- primary (ciano) `196 90% 63%` · botão sólido do login `#08719b`
- sidebar: na tela real o menu é roxo quase preto (`263 95% 8%`, com brilho avermelhado sutil no topo), texto `210 20% 98%`. Item ativo e aba ativa em laranja-salmão `#ffa276` (rgb 255,162,118), peso 600. Fundo do conteúdo `#f1f5f9`, barra superior branca.
- success `146 50% 43%` · warning `45 93% 47%` · destructive `0 84.2% 60.2%`

Tema escuro (existe no Radar; o "print escuro" do Mapa pode ser este tema ou só o menu escuro. Conferir com o print):
- background `263 95% 8%` · card e popover `265 92% 10%` · muted `264 75% 14%`
- border `265 60% 20%` · input `261 94% 18%` · foreground `210 20% 98%`
- primary continua ciano `196 90% 63%`, com texto `222.2 47.4% 11.2%` sobre ele
- sidebar `263 95% 8%`, borda `265 60% 20%`
- gráficos: `#3987e5 #d95926 #199e70 #c98500 #d55181 #9085e9 #e66767`

Implementar as variáveis como `--background`, `--card`, `--primary` etc. (nomes do shadcn), com tema claro em `:root` e escuro em `.dark`, e um botão de alternar tema. Isso facilita a TI reaproveitar o CSS.

Prints do Radar real (layout de menu, tabelas, filtros, fichas) ficam em `referencias/radar-prints/`. Se a pasta estiver vazia, usar só os tokens acima e perguntar antes de inventar layout de tela.

## Layout real do Radar (observado no navegador em 24/11/2026)
Usar como referência de disposição. Os nomes e dados da demonstração são fictícios, nunca copiar clientes reais.

**Estrutura geral:** menu lateral esquerdo recolhível (logo "Radar fora da curva", busca "Buscar módulo…", bloco "Fixados" com ícones coloridos em quadradinhos arredondados, grupos expansíveis: Mapa de Inclusão, Meu Painel, Gestão de Pessoas, Clientes > Cadastro de Clientes, Comunicados, Diário do Cliente, Distribuição de Lucros, Documentos, Onboarding Clientes, Processos, Protocolo…, Suporte, Cérebro, Administração; usuário embaixo). Topo branco com ícones à direita (bug, sparkle com contador, sino, avatar com iniciais). Conteúdo em cartões brancos com borda fina e cantos arredondados.

**Onboarding de Clientes** (`/admin/onboarding`, abas por `?tab=`): título 30px peso 700 + subtítulo cinza. Barra de abas em cápsula cinza-clara com ícone + texto: Dashboard, Implantações, Fluxo, Cascata, Etapas, Grupos, Atividades. Aba ativa em laranja-salmão com fundo suave.
- Dashboard: 6 cartões de indicador (Implantações em preto, Pendentes em vermelho, Em Andamento em laranja, Concluídas em verde, Progresso Geral com barra azul/escura, Tempo médio desde abertura em ciano). Abaixo, cartões "Status Geral das Atividades" (gráfico de rosca) e "Atividades por área" (barra de progresso por área com 3 pílulas numéricas vermelha/laranja/verde), depois "Empresas que Precisam de Atenção". Títulos de cartão com linha ciano embaixo.
- Implantações: cartão com título e texto explicando "Confirmar no Radar", botão ciano "+ Nova Implantação" no canto. Busca "por nome, CNPJ ou código…" e filtro "Célula: Todas" (pílula preta). Tabela: Código (cinza, negrito) · Cliente (nome em azul-link, CNPJ pequeno embaixo) · Grupo Econômico · Status (pílula ciano "Em andamento") · Criado em · Progresso · Ações (ícone ⓘ em círculo + lixeira vermelha).

**Mapa de Inclusão** (`/mapa-inclusao`): cabeçalho com ícone roxo em quadradinho, título "Mapa de Inclusão" e subtítulo "O documento de entrada de cada cliente novo e o aceite dos setores." Aviso cinza: "A empresa entra aqui quando o time aperta Confirmar no Radar. Fica liberada quando todos os setores da célula aprovarem."
- Faixa de controles em cartão: pílulas-contador pequenas com ponto colorido ("41 empresas · 7 liberadas · 33 aguardando aceite · 1 sem célula"); busca "Buscar empresa ou CNPJ…"; seletor "Todas as empresas"; interruptor azul "Somente confirmadas no Radar"; botão "Grupos" com ícone.
- Tabela: cabeçalho em maiúsculas pequenas: EMPRESA · CÉLULA · SERVIÇOS CONTRATADOS · ENTRADA DO CLIENTE · PROGRESSO · STATUS. Empresa = quadradinho roxo com ícone de prédio + nome em maiúsculas negrito + CNPJ pequeno embaixo. Célula em pílula (Smart verde, Outsourcing laranja claro, Ágil azul). Serviços em pílula verde ("Todos" ou "Somente Fiscal"). Progresso = barra fina verde + "2/7" (7 grupos). Status em pílula âmbar com ícone de relógio ("Aguardando") ou verde ("Liberada"). Ações à direita: botão laranja sólido **Aceites** e botão branco com borda **Revisar mapa**.
- **Aceites abre como painel lateral à direita (sheet), não janela central.** Topo: quadradinho roxo + nome da empresa, linha "CNPJ · Versão 1 liberada em dd/mm/aaaa por NOME · Entrada em dd/mm/aaaa", "2/7 grupos" com barra, "Célula Smart", link roxo "Abrir mapa de inclusão completo". Abaixo "ACEITE POR SETOR · 2/7" com um cartão por setor (ex.: Contábil Smart, Controladoria, DP Smart, Financeiro, Fiscal Smart, Societário, Sucesso do Cliente): nome + etiqueta da célula (verde "Smart" ou preta "todas as células"), contagem "0/2 aprovaram" e chips com os nomes dos aprovadores. Setor aprovado fica com fundo e borda verdes e ícone de check.
- **Ficha "Revisar mapa"** (`/mapa-inclusao/<id>`): barra superior "← Mapa de Inclusão · Tudo salvo" à esquerda e, à direita, "Exportar PDF", "Salvar rascunho" (cinza quando nada mudou) e botão roxo "Publicar versão 2". Cartão de cabeçalho com fundo em degradê rosado-lilás: ícone roxo, nome em maiúsculas + "Nº 24275", CNPJ, campos "Data de entrada" e "Célula" (pílula), pílula "2/7 grupos" no canto. Faixa verde: "Versão 1 liberada em … por NOME" + "Aguardando aceite dos setores (…)". Legenda de origem dos dados com bolinhas coloridas: Athenas (ERP interno), Radar, Lista pré-definida, Questionário do cliente, Preenchimento manual. Abaixo, cartão lateral "SEÇÕES DO MAPA" com as 8 seções numeradas e, à direita, os cartões de seção (ícone roxo, "1. Cadastro", descrição). Cada campo mostra rótulo + selo de origem (ex.: "ATHENAS" em pílula ciano) e o valor em caixa com fonte monoespaçada.

**Documentos → Transição** (`/documentos`, módulo "Gestão de Documentos", ícone roxo; abas: Cadastro de Documentos · Vincular Documento · Movimento · **Transição** · Solicitações). Dentro de Transição há sub-abas **Processos** e **Templates**.
- Lista de Processos: filtros em linha: mês ("Novembro/2026"), "Todos os clientes", "Todas as células", "Todos os setores", "Todos os tipos" (opções: Todos, **Entrada**, **Saída**), "Todos os status". Botão laranja **+ Nova Transição** abaixo dos filtros. A visão do Onboarding de entrada é esta lista filtrada por **Tipo = Entrada**.
- Colunas: CLIENTE (nome em maiúsculas negrito + "Matriz · CNPJ" pequeno) · CÉLULA (texto em maiúsculas) · TIPO (pílula: Entrada azul com seta para baixo, Saída amarela com seta para cima) · STATUS (pílula "Aberto") · SETORES (mini-etiquetas com contagem enviados/total por setor, ex.: CTB 0/13, FSC 1/2, DP 1/34, SOC 0/4, SEM 1/1; fica verde quando o setor completa, laranja quando parcial, cinza quando zerado) · TOTAL (pílula "2/3" com legenda "ENVIADOS / TOTAL") · DATA · ações (olho para abrir, ícone de link para copiar).
- **Detalhe do processo** (clica no olho): seta de voltar, nome do cliente com lápis de edição, "Matriz · CNPJ", linha "Entrada • Aberto". Botões à direita: **Copiar Link**, **Concluir**, **Cancelar transição** (contorno amarelo). Faixa com "Data de Entrada:" (campo de data), barra de progresso ciano/escura e "2/3 enviados". Bloco **OBSERVAÇÕES GERAIS** com borda laranja à esquerda e botão "Adicionar" (texto de ajuda: incluir data de saída, disponibilização por setor etc.). **Checklist de Documentos** com busca e botão laranja **+ Adicionar Item**; tabela agrupada por setor ("Fiscal (1/2 enviados)", "Sem setor (1/1 enviados)") com colunas DOCUMENTO (asterisco = obrigatório) · SETOR · VENCIMENTO · STATUS (pílula "Enviado" verde ou "Pendente" cinza) · ARQUIVOS (nome do arquivo anexado ou "Nenhum") · AÇÕES (enviar arquivo, remover, marcar N/A). **Histórico** no fim: linhas com data/hora, evento ("Transição de entrada criada", "Documento X postado internamente") e e-mail de quem fez.
- **Janela "Nova Transição de Cliente"** (modal central com rolagem): campo **Tipo** (select: "Entrada (receber do contador anterior)" ou Saída); **Cliente** (busca); **Data de Entrada**; bloco **Dados do contador anterior** com Nome do escritório/contador, E-mail e Telefone; **Checklist de documentos (0/55)** com links "Selecionar todos" e "Limpar" e lista de caixas de seleção, cada uma com a etiqueta do setor à direita (ex.: Balancete de Implantação, Balancetes mensais de todo o período corrente, Razões, Relatório das retenções… todos Contábil); **Observações** (texto); rodapé com **Cancelar** e **Criar Transição** (ciano, desabilitado até preencher).
- Na demonstração: o Onboarding de entrada deve mostrar essa lista filtrada por Entrada, o detalhe do processo e o botão para criar nova transição (com a janela acima), todos ligados à Empresa Teste. Registrar documento recebido muda a pílula de status, o contador por setor, o "enviados/total" e o Dashboard.

**Ficha da implantação = "Checklist de Implantação"** (`/admin/onboarding/implantacao/<id>`; abre ao clicar no nome da empresa na aba Implantações). Uma única página longa, sem as abas do painel:
- Topo: seta de voltar, ícone de prédio, título "Checklist de Implantação", nome da empresa em maiúsculas, "CNPJ • Comp: 11/2026" e botão-etiqueta **"Âncora: 17/11/2026"** com ícone de recarregar (data âncora editável).
- Cartão **"Reunião de onboarding · Sucesso do Cliente"**: aviso âmbar "Questionário do cliente pendente" (com quem liberou sem questionário, data e motivo, e o texto "as respostas do cliente ainda não estão no Radar: confirme com o Comercial"); linha verde "Reunião confirmada para 26/11/2026 às 10hs (e-mail enviado em …)"; campo "Remarcar: nova data e horário" + botão ciano **"Enviar confirmação + questionário técnico"**; rodapé "Questionário técnico: 0 de 5 seções salvas" e **Copiar link**.
- Cartão **Progresso Geral** (39%, barra ciano/escura) com "Total · Concluído · Em andamento · Pendente" e botões **Minimizar todos** e alternância **Por etapas / Por datas**.
- Etapas recolhíveis: bolinha colorida + nome + barra + % (Backoffice 67%, Boas Vindas, Implantação CS, DP, Fiscal, Contábil, Fechamento). Dentro, subgrupos com etiqueta do setor e "N itens" (ex.: "Sucesso do cliente · 12 itens").
- Cada tarefa é um cartão: título, 📅 data (todas = data âncora), botões **Obs** e **Anexos**, e à direita o **status em pílula com seta de menu** (Pendente, Em andamento, Concluído, **N/A** cinza, **C/ Atraso** laranja). N/A automático mostra "Obs: Marcada como N/A automaticamente — empresa não possui contador anterior." ou "…conforme respostas do CRM Comercial (empresa/grupo Contplan)."
- Modelo real observado (Padrão): Backoffice (12 itens: balancete, ata de lucros, gerar/iniciar transição, agendar boas-vindas com as áreas, pasta do cliente, validar responsável IRPF, checklist inicial, **liberação do Mapa de Inclusão**, certificado digital, cadastro Athenas 3000, cadastro Tareffa) · Boas Vindas (análise do mapa por Contábil, Fiscal e DP + validar documentos + e-mail pós-reunião com ata, gravação e contatos) · Implantação CS (balancete de implantação, validar documentação, **reunião de revisão 30d, revisão 60d**) · Implantação DP (1ª, 2ª e 3ª folha) · Implantação Fiscal (15 itens) · Implantação Contábil (saldos, 1º/2º/3º balancete) · Fechamento (acompanhamento de transição contábil).

## Cadastro de Acessos (formulário por link) · NOVO
Substitui a planilha de permissões, que hoje é enviada, preenchida e devolvida por e-mail. O cliente recebe um link, preenche e pronto: chega direto no onboarding da empresa, sem e-mail de volta. Entra na jornada **depois do treinamento das plataformas**, que costuma ser marcado na reunião de boas-vindas (ver acima).

**Fluxo (do `Fluxo_do_Cadastro_de_Acessos.html`):** Treinamento realizado → Operações gera o link dentro do onboarding da empresa (o link já leva razão social e CNPJ; o cliente nunca digita a empresa) → envia ao cliente (WhatsApp ou e-mail) → cliente abre o link exclusivo → confere a empresa e cadastra os usuários → envia → Radar confere o token, valida, grava e gera protocolo → anexa ao onboarding → Operações confere os dados → se errado, **pede ajuste** (o mesmo link volta a receber; cliente corrige e reenvia) → se certo, cria os acessos e envia as orientações → conclui a etapa e fecha o link.
Estados: Link enviado → Link aberto → Recebido → Em conferência → Pendente de ajuste ⇄ Em conferência → Concluído. Separar, dentro de Concluído, **Acessos criados** e **Orientações enviadas** (data e canal de cada um).

**Campos do formulário (planilha + proposta, juntos):**
- Quem está preenchendo ("Responsável pela liberação").
- Por usuário: Nome, Cargo, E-mail, Telefone, **Empresas de acesso (em caso de grupo)**, Observações.
- Plataformas por usuário: **Athenas** (recebimento dos documentos), **Agidesk** (atendimento, chamados), **Portal do Cliente** (envio dos documentos).
- **Permissões por área**, por usuário: DP, Contábil, Fiscal, Financeiro, Societário.
- **Responsável pelo envio de documentos** (obrigatório, ao menos um).
- Consentimento LGPD.
- Validações: e-mail válido e sem repetição, ao menos uma plataforma por usuário, ao menos um responsável por documentos.
- Lacunas a avisar à TI: a proposta do Fluxo não tem permissões por área nem empresas do grupo (a planilha tem); a planilha não tem telefone nem responsável pelo envio de documentos (o processo exige). O formulário final deve ter os dois conjuntos.

**O que implementar na demonstração (Empresa Teste):**
1. No cartão da reunião do Onboarding, além da data de boas-vindas, o **treinamento das plataformas** com data, "A agendar" e remarcar. Mesma data na ficha, no cartão e no Dashboard.
2. Bloco **Acessos** na ficha (e atalho no menu, se fizer sentido): botão **Gerar link** (só habilitado depois do treinamento registrado). Gerar de novo devolve o MESMO link ativo (sem duplicar). Botões Copiar link e Revogar.
3. Botão **"Abrir como cliente"** que mostra o formulário como o cliente vê: página pública, empresa fixa no topo (não editável), usuários adicionáveis, plataformas, permissões por área, responsável por documentos, consentimento. Ao enviar: protocolo `ACE-2026-nnnnnn`, mensagem de recebido, estado **Recebido**. Visual do formulário: identidade Contplan (azul-marinho e laranja), porque é página externa ao Radar; as telas internas seguem o tema do Radar.
4. De volta à visão interna: aviso "Cliente abriu o link" e "Cliente enviou os dados"; bloco com usuários, plataformas, permissões, responsável por documentos e histórico (quem mudou o quê, quando). Ações: **Em conferência**, **Pedir ajuste** (com observação, volta a "Pendente de ajuste" e o formulário reabre para o cliente), **Concluir** (marca Acessos criados e Orientações enviadas, fecha o link).
5. Reenviar o formulário depois de Concluído mostra "link encerrado" (equivalente ao 410). Enviar de novo enquanto está Recebido não duplica a solicitação.
6. Efeitos nas outras telas: Dashboard mostra a situação dos acessos e a próxima ação ("Contatar cliente para marcar o treinamento", "Aguardar o cliente preencher", "Conferir acessos"); checklist da ficha atualiza as tarefas de acessos; roteiro de teste da Vanessa troca o item de acessos por este fluxo.
7. Substituir na demonstração os 4 passos antigos de acessos (Treinamento, Checklist devolvido, Acessos criados, Orientações enviadas) por este fluxo.

**Na aba Especificação (para a TI), do Fluxo:** seis rotas (gerar convite, revogar, registrar abertura [pública], receber solicitação [pública], consultar, atualizar status), quatro tabelas (`convite_acesso`, `solicitacao_acesso`, `solicitacao_usuario`, `solicitacao_historico`), token assinado pelo Radar com empresa dentro, empresa sempre vinda do convite, validação no servidor, limite de tentativas e CORS, LGPD, perfis de acesso. Acrescentar ao corpo da solicitação os campos `companies` (empresas do grupo) e `permissions` (DP, Contábil, Fiscal, Financeiro, Societário) por usuário. Decisões abertas da proposta: limite de dias do link (sugestão 30 sem uso), avisos ao abrir e ao enviar, etapa do onboarding ("Acessos às plataformas"), conteúdo do token, retenção dos dados, endereço de publicação do formulário. Repetir a nota: nomes de rotas e tabelas são sugestão, ninguém acessou a API do Radar. Adicionar: quem agenda o treinamento quando não saiu marcado na reunião (A validar).

## Repetições e inconsistências vistas no Radar real (a Maria Eduarda pediu atenção a isso)
Na demonstração, mostrar a versão ENXUTA e registrar o ajuste proposto na aba Especificação. Não copiar a duplicação.
1. **Etapa e grupo com o mesmo nome** ("Backoffice > Backoffice", "Implantação CS > Implantação CS"): um nível a mais sem informação.
2. **Transição contábil aparece em 3 etapas** (Backoffice: 4 itens; Implantação CS: validar balancete; Fechamento: acompanhar transição) e de novo no módulo Documentos → Transição. Proposta: uma tarefa só, ligada ao processo de Transição, com status vindo dele.
3. **Boas-vindas em 3 lugares**: cartão "Reunião de onboarding" no topo, tarefa "Agendamento das boas vindas com as áreas" no Backoffice e a etapa Boas Vindas. Proposta: um agendamento único (já é a regra) e as tarefas só leem a data.
4. **"Análise do Mapa Inclusão" repetida por setor** (Contábil, Fiscal, DP), cada uma com a mesma tarefa "Elaborar questionamentos para reunião de Boas Vindas". Proposta: uma tarefa por setor dentro de um grupo único, ou o status do aceite do próprio Mapa.
5. **"Liberação do Mapa de Inclusão para as áreas"** é tarefa manual de checklist, mas o Mapa já é um módulo com aceites. Proposta: status vindo do Mapa.
6. **Revisão 30d e 60d** como tarefas, enquanto o processo definido tem 3 revisões. Proposta: alinhar com o módulo de Acompanhamento (pendência de TI).
7. **Fiscal com 15 itens, 11 deles começando com "Se possuir apuração ICMS/PIS-COFINS - Analise SPED…"**. Proposta: agrupar em "Análise SPED Fiscal" com subitens condicionais.
8. **Todas as tarefas têm a mesma data (a âncora)**, então o prazo não diferencia nada. Proposta: prazo por etapa (cadastros e mapa em até 2 dias; 1ª revisão aos 30 dias).
9. **N/A ocupam cartões inteiros** e contam como 100% (etapas Boas Vindas e Implantação CS aparecem 100% sem nada feito). Proposta: recolher N/A numa linha e mostrar "N/A (n)" separado do progresso. O resumo também não fecha: Total 44, Concluído 1, Pendente 27 (os N/A não aparecem).
10. **Mesmo documento em vários lugares**: "último balancete fechado" no Backoffice, "balancete de implantação" na Implantação CS, na janela Nova Transição e no Cartão do Comercial. Proposta: um item de documento só, na Transição, que alimenta os demais.

## Dados e API
O Radar tem API. Nomes de campos dos dados fictícios devem seguir os da API real quando a Maria Eduarda enviar exemplos de resposta (`referencias/api/`). Enquanto isso, centralizar todos os dados em `state.js` com nomes claros, para trocar depois por chamadas à API sem mexer nas telas.

## Regras de trabalho
1. Ler o contexto e abrir o HTML atual antes de mexer. Listar o que já existe e o que falta.
2. Trabalhar uma tela por vez, na ordem de prioridade abaixo. Depois de cada tela: abrir no navegador (Playwright), clicar, tirar screenshot e conferir. Não declarar pronto sem testar.
3. Telas devem parecer telas do Radar (lista, filtros, tabelas, fichas, modais), não texto explicativo. Textos de "Pra TI" ficam só na aba Especificação.
4. Um único estado (`state.js`, objeto de empresas). Toda tela lê dele e toda ação grava nele. Estado derivado por funções (etapa atual, situação por módulo, próxima ação). A empresa selecionada acompanha a Vanessa entre as telas.
5. Ações idempotentes: repetir Confirmar no Radar ou publicar versão já liberada NÃO duplica empresa, mapa nem notificação, e mostra mensagem clara.
6. Não inventar regra. O que depende de decisão fica marcado como "A validar" na tela de Especificação (ver lista abaixo).
7. Acessibilidade básica: foco visível, botões reais, aria-live nas mensagens.
8. Sem dependência do ambiente do Claude: Mermaid e fontes via npm/CDN ou arquivos locais. O projeto precisa abrir no navegador do PC da Vanessa.

## Estrutura de arquivos desejada
```
index.html
css/styles.css
js/state.js        dados fictícios + regras derivadas
js/nav.js          menu lateral e roteamento por hash
js/jornada.js (Dashboard)  js/crm.js  js/onboarding.js  js/mapa.js
js/transicao.js  js/acompanhamento.js  js/diario.js  js/offboarding.js
js/spec.js         especificação para a TI e critérios de aceite
js/fluxograma.js
referencias/
```
Pode abrir com servidor simples (`npx serve`), mas o `index.html` deve funcionar também por duplo clique se possível.

## Menu lateral
Um único item "Jornada do Cliente" com setinha que abre/fecha os atalhos. Cada atalho vai direto à tela. Destaque da aba aberta. Atalhos: Dashboard, CRM Comercial, Onboarding, Mapa de Inclusão, Documentos · Transição, Acompanhamento, Diário do Cliente, Offboarding, Especificação, Fluxograma. (Na demonstração, a pedido da Maria Eduarda: o atalho da Transição se chama "Transição contábil" e há também "Formulários recebidos".)

## Prioridade de implementação
1. **Mapa de Inclusão conforme o print escuro** (lista, janela de Aceites, ficha "Revisar mapa").
2. Onboarding → Implantações: lista com busca e filtros (célula, grupo, status, data de criação, progresso). Nome da empresa abre o Checklist; ícone ⓘ abre o Cartão do Comercial.
3. CRM Comercial bloqueado (tela de acesso restrito na demonstração).
4. Cartão do Comercial completo + documentos iniciais fictícios + dados faltantes/inconsistentes destacados.
5. Ficha da implantação completa (ver abaixo).
6. Acompanhamento com as 3 revisões registráveis por setor + Diário com abas Registro e Análise.
7. **Offboarding e Transição de Saída** (hoje inexiste).
8. Dashboard: filtro por situação, matriz/filiais com andamentos próprios.
9. Fluxograma e Especificação atualizados com offboarding.

## Detalhes por tela

### Mapa de Inclusão (módulo próprio, vinculado à empresa)
- Lista: contadores (Empresas, Liberadas, Aguardando aceite, Sem célula). Busca por empresa ou CNPJ, filtro de situação, opção "Somente confirmadas no Radar", botão "Grupos". Colunas: Empresa (CNPJ abaixo), Célula, Serviços contratados, Entrada do cliente, Progresso (grupos aprovados), Status. Ações: **Aceites** (janela por setor) e **Revisar mapa** (ficha). Posição dos controles e colunas = a do print.
- Serviços e data de entrada vêm do cadastro da empresa, não fixos.
- Ficha: empresa, CNPJ, célula, data de entrada, versão, grupos aprovados, origem dos dados, salvar rascunho, histórico, versão enviada aos gestores, publicar. "Exportar PDF" abre a impressão do navegador.
- 8 seções: Cadastro, Contatos do Cliente, Tributação, Filiais, Informações do Cliente, Certidões e Situação Fiscal, Observações, Questionário do Cliente. Origem dos dados indicada (Athenas, Radar, lista, questionário, manual). Observação que exige providência vira demanda no Suporte.
- Roteamento: Smart e filiais seguem direto na triagem inicial. Agile e Outsourcing enviam documentos e mapa ao Sallin para validação. Aceite dos gestores/supervisores vem depois do Sallin quando se aplica. Com os aceites, a versão aprovada fica disponível a todos e dispara "Chegada de empresa nova" (uma única vez).
- Progresso por setor visível da revisão à publicação.

### Onboarding / Implantações / Ficha
- Hierarquia: Onboarding → Implantações → Cartão do Comercial.
- Abas: Dashboard (indicadores e pendências por área), Implantações, Fluxo (filtros por setor e status), Cascata (progresso por empresa e etapa), Etapas, Grupos, Atividades (configuração dos modelos).
- Ficha: introdução, competência, data âncora, questionários, checklist por etapa ou por data. Tarefa com prazo, status, observações, anexos e motivo de N/A.
- Modelo Padrão: Backoffice, Boas-Vindas, Implantação CS, DP, Fiscal, Contábil, Fechamento. Modelo Operação Outsourcing acrescenta Pré-Onboarding (Comercial).
- Confirmar no Radar: consulta o CNPJ, cria a implantação pelo modelo do CRM, libera a empresa no Mapa. Falha na consulta = erro + nova tentativa sem duplicar. Prazo interno: até 2 dias para cadastro e mapa (contagem em dias úteis ou corridos = A validar).
- Reunião de boas-vindas (no Radar: "Reunião de onboarding") é o MESMO agendamento. Data e hora iguais na ficha, no cartão e no Dashboard. Sem data: "A agendar" + próxima ação "Contatar o cliente". Nicole conduz, registra combinados e agenda a 1ª revisão para DEPOIS DE 30 DIAS DA EMPRESA NA CONTPLAN (não a partir da data da reunião). Pós-reunião: ata, gravação e contatos.
- Treinamento das plataformas: a data costuma ser marcada na própria reunião de boas-vindas, mas às vezes fica sem data e ninguém volta ao cliente para marcar. Tratar como a reunião: mostrar a data na ficha, no cartão e no Dashboard; sem data = "A agendar" + próxima ação "Contatar o cliente para marcar o treinamento" (quem agenda = A validar; Operações conduz o treinamento).
- Acessos = **Cadastro de Acessos por formulário via link** (substitui a planilha "Checklist das Permissões de Acesso"). Ver a seção "Cadastro de Acessos" abaixo. "Acessos criados" e "Orientações enviadas" continuam estados distintos.
- Operações cuida de cadastros, parâmetros, mapa, documentos, treinamento e acessos. Nicole conduz boas-vindas e follow-up. As duas equipes falam direto com o cliente.

### Cartão do Comercial
Mostrar: razão social, CNPJ, matriz e filiais, grupo, endereço, natureza jurídica, tributação, célula, competência de início, serviços, ERP, contato principal; contador anterior (contato, última competência, documentos recebidos/pendentes); boas-vindas (situação, data/hora do mesmo agendamento). Documentos iniciais fictícios consultáveis. Dados faltantes e inconsistentes destacados (ex.: telefone no campo de e-mail; balancete pendente quando o checklist indica N/A por falta de contador anterior). Correção volta ao Comercial.

### Transição de Entrada
Reproduzir a tela real de Documentos → Transição (ver "Layout real do Radar": lista filtrada por Entrada, detalhe do processo e janela "Nova Transição de Cliente"). Só quando há contador anterior; senão "Não se aplica". Operações solicita documentos (incluindo último balanço/balancete fechado), acompanha conferência por setor, registra pendência e próximo contato. Registrar documento recebido atualiza transição, ficha e Dashboard.

### Acompanhamento e Diário
Começa após implantação e cadastro nas plataformas. Costuma durar 90 dias, pode ser estendido (registrar motivo, responsável, próxima revisão). Três revisões; em cada uma, CADA SETOR registra: documentos recebidos, acessos, dificuldades, pendências, responsável, próxima ação; e a avaliação do cliente (usa as plataformas, envia documentos pelo Portal, precisa de auxílio ou novo treinamento). Só permitir decisão de encerrar/estender após as três revisões registradas. Diário: abas Registro e Análise; dificuldade → Operações fala com o cliente e registra o retorno → Nicole acompanha. Continua disponível após o acompanhamento e para clientes antigos com pontos de atenção.

### Offboarding e Transição de Saída (NOVO)
Mesma empresa teste. Fluxo: solicitação e motivo da saída → formalização do distrato → data de encerramento → última competência de responsabilidade da Contplan → Transição de Saída. Por área: o que entregar, prazo aplicável (reflete contrato e caso), o que já foi disponibilizado, o que está pendente, destinatário (cliente ou nova contabilidade) e evidência de entrega. Histórico e motivos de saída agregados para a gestão ver recorrências.

### Dashboard
Mostra qual empresa exige ação, responsável, o que fazer e até quando. Busca por nome, CNPJ ou código. Filtros: equipe, responsável, célula, prazo, etapa, situação das boas-vindas, situação por módulo. Matriz e filiais com andamentos próprios (mesmo grupo). Status próprios de Implantação, Mapa, Transição e Acompanhamento. Ordenar pelo prazo da próxima ação. Base de 1.200+ empresas e meses com 20+ entradas, incluindo casos de meses anteriores.

## Roteiro que a Vanessa precisa conseguir testar
1. Abrir a Empresa Teste e conferir cartão e documentos iniciais.
2. Simular cadastro e Confirmar no Radar; ver a empresa no Mapa de Inclusão.
3. Marcar/remarcar boas-vindas; mesma data no cartão, na ficha e no Dashboard.
4. Avançar a transição, validar o mapa (quando aplicável), simular aceites por setor e publicar.
5. Registrar treinamento, retorno do checklist, acessos criados e orientações enviadas.
6. Concluir a implantação; achar a 1ª revisão já agendada; registrar as 3 revisões; simular dificuldade tratada por Operações no Diário.
7. Simular a saída da mesma empresa; acompanhar distrato e entregas por setor.

## Pontos que dependem da Vanessa ou da TI (marcar "A validar" na Especificação)
- Contagem do prazo de 2 dias (úteis ou corridos).
- Prioridade do roteamento quando uma filial também é Agile ou Outsourcing.
- Regra de reaprovação do mapa após ajustes.
- Integração das tarefas de revisão de 30/60 dias do Radar com as três revisões.
- Quais campos chegam do CRM; quem vê informações comerciais e financeiras.
- Campos reais do detalhe de um processo de Transição (só a lista por Entrada foi conferida).
- Atribuição do Backoffice, que no Radar ainda aparece como CS em parte.

## Entrega
Ao terminar cada rodada, informar: o que foi testado (cliques e telas), o que ainda depende da Vanessa/TI e o que ficou de fora.
