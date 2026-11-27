# Jornada do Cliente · Contplan (demonstração para o Radar)

## O que é
Demonstração interativa em HTML para a Vanessa (gestora) percorrer a jornada de UMA empresa teste ("Empresa Teste Ltda"), do onboarding ao offboarding, clicar nas ações, ver o efeito nas telas seguintes e validar a proposta. Depois ela leva o painel à TI para implementação no Radar (sistema interno). Dados 100% fictícios. Nada é enviado a lugar nenhum.

Quem pede o trabalho: Maria Eduarda (Sucesso do Cliente). Idioma de tudo: português do Brasil.

## Arquivos de referência (na pasta /referencias)
- `Jornada_do_Cliente.html`: versão atual. Ponto de partida. Preservar layout geral, menu lateral e interações que já funcionam.
- `contexto.md`: texto completo do pedido (regras de negócio). É a fonte da verdade.
- `print-mapa-inclusao.png`: print ESCURO do Mapa de Inclusão no Radar. Referência visual obrigatória da lista, das colunas e da posição dos controles. Se o arquivo não estiver na pasta, PARE e peça antes de mexer no visual do Mapa.

## Visual: parecer o Radar (obrigatório)
O Radar (radarforadacurva.com.br) é um app shadcn/Tailwind. A demonstração deve usar os MESMOS tokens, e não a paleta roxa/laranja do HTML antigo. Trocar as variáveis CSS do HTML atual por estas (valores HSL do CSS real do Radar):

Fontes: **Manrope** (títulos, botões, campos) e **Inter** (texto corrido). Raio: 8 a 10 px. Sombras leves.

Tema claro:
- background `210 40% 96.1%` · foreground `222.2 47.4% 11.2%` · card `0 0% 100%`
- border e input `214.3 31.8% 78%` · muted-foreground `215.4 16.3% 46.9%`
- primary (ciano) `196 90% 63%` · botão sólido do login `#08719b`
- sidebar `222.2 47.4% 11.2%`, texto `210 20% 98%`, item ativo/accent `217.2 32.6% 17.5%` com texto ciano
- success `146 50% 43%` · warning `45 93% 47%` · destructive `0 84.2% 60.2%`

Tema escuro (é o do print do Mapa de Inclusão):
- background `263 95% 8%` · card e popover `265 92% 10%` · muted `264 75% 14%`
- border `265 60% 20%` · input `261 94% 18%` · foreground `210 20% 98%`
- primary continua ciano `196 90% 63%`, com texto `222.2 47.4% 11.2%` sobre ele
- sidebar `263 95% 8%`, borda `265 60% 20%`
- gráficos: `#3987e5 #d95926 #199e70 #c98500 #d55181 #9085e9 #e66767`

Implementar as variáveis como `--background`, `--card`, `--primary` etc. (nomes do shadcn), com tema claro em `:root` e escuro em `.dark`, e um botão de alternar tema. Isso facilita a TI reaproveitar o CSS.

Prints do Radar real (layout de menu, tabelas, filtros, fichas) ficam em `referencias/radar-prints/`. Se a pasta estiver vazia, usar só os tokens acima e perguntar antes de inventar layout de tela.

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
js/carteira.js  js/crm.js  js/onboarding.js  js/mapa.js
js/transicao.js  js/acompanhamento.js  js/diario.js  js/offboarding.js
js/spec.js         especificação para a TI e critérios de aceite
js/fluxograma.js
referencias/
```
Pode abrir com servidor simples (`npx serve`), mas o `index.html` deve funcionar também por duplo clique se possível.

## Menu lateral
Um único item "Jornada do Cliente" com setinha que abre/fecha os atalhos. Cada atalho vai direto à tela. Destaque da aba aberta. Atalhos: Carteira, CRM Comercial, Onboarding, Mapa de Inclusão, Documentos · Transição, Acompanhamento, Diário do Cliente, Offboarding, Especificação, Fluxograma.

## Prioridade de implementação
1. **Mapa de Inclusão conforme o print escuro** (lista, janela de Aceites, ficha "Revisar mapa").
2. Onboarding → Implantações: lista com busca e filtros (célula, grupo, status, data de criação, progresso). Nome da empresa abre o Checklist; ícone ⓘ abre o Cartão do Comercial.
3. CRM Comercial bloqueado (tela de acesso restrito na demonstração).
4. Cartão do Comercial completo + documentos iniciais fictícios + dados faltantes/inconsistentes destacados.
5. Ficha da implantação completa (ver abaixo).
6. Acompanhamento com as 3 revisões registráveis por setor + Diário com abas Registro e Análise.
7. **Offboarding e Transição de Saída** (hoje inexiste).
8. Carteira: filtro por situação, matriz/filiais com andamentos próprios.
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
- Reunião de boas-vindas (no Radar: "Reunião de onboarding") é o MESMO agendamento. Data e hora iguais na ficha, no cartão e na carteira. Sem data: "A agendar" + próxima ação "Contatar o cliente". Nicole conduz, registra combinados e agenda a 1ª revisão para DEPOIS DE 30 DIAS DA EMPRESA NA CONTPLAN (não a partir da data da reunião). Pós-reunião: ata, gravação e contatos.
- Acessos: treinamento → Checklist de Permissões enviado → cliente devolve (responsável pelo envio de documentos OBRIGATÓRIO) → Operações cria acessos (Athenas Online, Agidesk, Portal do Cliente) → envia orientações. "Acessos criados" e "Orientações enviadas" são estados distintos.
- Operações cuida de cadastros, parâmetros, mapa, documentos, treinamento e acessos. Nicole conduz boas-vindas e follow-up. As duas equipes falam direto com o cliente.

### Cartão do Comercial
Mostrar: razão social, CNPJ, matriz e filiais, grupo, endereço, natureza jurídica, tributação, célula, competência de início, serviços, ERP, contato principal; contador anterior (contato, última competência, documentos recebidos/pendentes); boas-vindas (situação, data/hora do mesmo agendamento). Documentos iniciais fictícios consultáveis. Dados faltantes e inconsistentes destacados (ex.: telefone no campo de e-mail; balancete pendente quando o checklist indica N/A por falta de contador anterior). Correção volta ao Comercial.

### Transição de Entrada
Só quando há contador anterior; senão "Não se aplica". Operações solicita documentos (incluindo último balanço/balancete fechado), acompanha conferência por setor, registra pendência e próximo contato. Registrar documento recebido atualiza transição, ficha e carteira.

### Acompanhamento e Diário
Começa após implantação e cadastro nas plataformas. Costuma durar 90 dias, pode ser estendido (registrar motivo, responsável, próxima revisão). Três revisões; em cada uma, CADA SETOR registra: documentos recebidos, acessos, dificuldades, pendências, responsável, próxima ação; e a avaliação do cliente (usa as plataformas, envia documentos pelo Portal, precisa de auxílio ou novo treinamento). Só permitir decisão de encerrar/estender após as três revisões registradas. Diário: abas Registro e Análise; dificuldade → Operações fala com o cliente e registra o retorno → Nicole acompanha. Continua disponível após o acompanhamento e para clientes antigos com pontos de atenção.

### Offboarding e Transição de Saída (NOVO)
Mesma empresa teste. Fluxo: solicitação e motivo da saída → formalização do distrato → data de encerramento → última competência de responsabilidade da Contplan → Transição de Saída. Por área: o que entregar, prazo aplicável (reflete contrato e caso), o que já foi disponibilizado, o que está pendente, destinatário (cliente ou nova contabilidade) e evidência de entrega. Histórico e motivos de saída agregados para a gestão ver recorrências.

### Carteira
Mostra qual empresa exige ação, responsável, o que fazer e até quando. Busca por nome, CNPJ ou código. Filtros: equipe, responsável, célula, prazo, etapa, situação das boas-vindas, situação por módulo. Matriz e filiais com andamentos próprios (mesmo grupo). Status próprios de Implantação, Mapa, Transição e Acompanhamento. Ordenar pelo prazo da próxima ação. Base de 1.200+ empresas e meses com 20+ entradas, incluindo casos de meses anteriores.

## Roteiro que a Vanessa precisa conseguir testar
1. Abrir a Empresa Teste e conferir cartão e documentos iniciais.
2. Simular cadastro e Confirmar no Radar; ver a empresa no Mapa de Inclusão.
3. Marcar/remarcar boas-vindas; mesma data no cartão, na ficha e na carteira.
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
