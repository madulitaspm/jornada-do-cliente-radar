Contexto novo: acabei de analisar o Radar real no navegador (tema, Mapa de Inclusão, Documentos → Transição, ficha de implantação). Use estas descobertas para ajustar a demonstração "Jornada do Cliente". Os dados da demonstração continuam fictícios. Não copie nomes, CNPJs ou clientes reais do Radar.

Se o `CLAUDE.md` estiver na raiz, ele já tem os detalhes completos (seção "Layout real do Radar"). Este prompt resume o que mudou e o que fazer.

## 1. Visual: trocar a paleta pela do Radar
O HTML atual é roxo e laranja. O Radar é um app shadcn/Tailwind. Trocar as variáveis CSS pelas dele, com tema claro em `:root` e escuro em `.dark`, e botão para alternar:
- Fontes: Manrope (títulos, botões, campos) e Inter (texto corrido). Raio 8 a 10 px.
- Claro: background `210 40% 96.1%`, card branco, foreground `222.2 47.4% 11.2%`, borda `214.3 31.8% 78%`, primary ciano `196 90% 63%`, success `146 50% 43%`, warning `45 93% 47%`, destructive `0 84.2% 60.2%`.
- Escuro: background `263 95% 8%`, card `265 92% 10%`, borda `265 60% 20%`, muted `264 75% 14%`.
- Menu lateral: roxo quase preto (`263 95% 8%`) com brilho sutil no topo, texto claro. Item ativo e aba ativa em laranja-salmão `#ffa276`, peso 600. Fundo do conteúdo `#f1f5f9`, topo branco, cartões brancos com borda fina.
- Estrutura do menu: busca "Buscar módulo…", bloco "Fixados", ícones coloridos em quadradinhos arredondados, grupos expansíveis.

## 2. Mapa de Inclusão (reproduzir o Radar)
- Cabeçalho: ícone roxo em quadradinho, título, subtítulo "O documento de entrada de cada cliente novo e o aceite dos setores." e aviso cinza sobre Confirmar no Radar.
- Controles num cartão: pílulas-contador com ponto colorido (empresas, liberadas, aguardando aceite, sem célula), busca por empresa ou CNPJ, seletor "Todas as empresas", interruptor "Somente confirmadas no Radar", botão "Grupos".
- Tabela: EMPRESA (quadradinho roxo com ícone + nome em maiúsculas + CNPJ pequeno) · CÉLULA (pílula: Smart verde, Outsourcing laranja claro, Ágil azul) · SERVIÇOS CONTRATADOS (pílula verde) · ENTRADA DO CLIENTE · PROGRESSO (barra fina verde + "2/7") · STATUS (pílula âmbar "Aguardando" ou verde "Liberada") · ações: botão laranja sólido **Aceites** e botão branco com borda **Revisar mapa**.
- **Aceites é um painel lateral à direita**, não janela central. Topo com empresa, CNPJ, versão, "2/7 grupos" com barra, célula e link "Abrir mapa de inclusão completo". Abaixo, "ACEITE POR SETOR · 2/7" com um cartão por setor: nome, etiqueta da célula, "0/2 aprovaram" e chips dos aprovadores. Setor aprovado fica com fundo e borda verdes e check.
- Ficha "Revisar mapa": barra superior "← Mapa de Inclusão · Tudo salvo", "Exportar PDF", "Salvar rascunho" e botão roxo "Publicar versão N". Cabeçalho em degradê rosado com ícone, nome, "Nº", CNPJ, Data de entrada e Célula. Faixa verde "Versão 1 liberada em … por …". Legenda de origem dos dados (Athenas, Radar, Lista pré-definida, Questionário do cliente, Preenchimento manual). Cartão lateral "SEÇÕES DO MAPA" com as 8 seções. Cada campo com selo de origem (ex.: "ATHENAS" em pílula ciano) e valor em caixa monoespaçada.
- Serviços contratados e data de entrada devem vir do cadastro da empresa, não valores fixos.

## 3. Documentos → Transição (refazer a tela de Transição)
A visão de Onboarding de entrada é a lista de Transição filtrada por **Tipo = Entrada**.
- Módulo "Gestão de Documentos" com abas Cadastro de Documentos, Vincular Documento, Movimento, **Transição**, Solicitações; sub-abas Processos e Templates.
- Filtros: mês, cliente, célula, setor, tipo (Todos, Entrada, Saída), status. Botão laranja **+ Nova Transição**.
- Tabela: CLIENTE (nome + "Matriz · CNPJ") · CÉLULA · TIPO (pílula Entrada azul / Saída amarela) · STATUS ("Aberto") · SETORES (mini-etiquetas CTB, FSC, DP, SOC, SEM com enviados/total; verde completo, laranja parcial, cinza zerado) · TOTAL ("2/3 enviados/total") · DATA · olho (abre) e link (copia).
- Detalhe do processo: voltar, nome com lápis, "Entrada • Aberto", botões Copiar Link, Concluir, Cancelar transição. Data de Entrada, barra "2/3 enviados", bloco OBSERVAÇÕES GERAIS com borda laranja e "Adicionar". Checklist de Documentos agrupado por setor com busca e "+ Adicionar Item": DOCUMENTO (asterisco = obrigatório) · SETOR · VENCIMENTO · STATUS (Enviado verde / Pendente cinza) · ARQUIVOS · ações (enviar, remover, N/A). Histórico no fim (data/hora, evento, quem fez).
- Janela **Nova Transição de Cliente**: Tipo ("Entrada (receber do contador anterior)" ou Saída), Cliente (busca), Data de Entrada, bloco Dados do contador anterior (nome, e-mail, telefone), Checklist de documentos (0/55) com "Selecionar todos" e "Limpar" e etiqueta de setor em cada item, Observações, botões Cancelar e Criar Transição (ciano, desabilitado até preencher).
- Ligar tudo à Empresa Teste: registrar documento recebido muda a pílula, os contadores por setor, o "enviados/total", a ficha e a carteira.

## 4. Ficha da implantação = "Checklist de Implantação"
Página longa (não abas): topo com voltar, título, empresa, "CNPJ • Comp: mm/aaaa" e botão **"Âncora: dd/mm/aaaa"** editável. Cartão **Reunião de onboarding · Sucesso do Cliente** com aviso âmbar do questionário pendente, linha verde "Reunião confirmada para … (e-mail enviado em …)", campo "Remarcar: nova data e horário", botão ciano "Enviar confirmação + questionário técnico", "Questionário técnico: 0 de 5 seções salvas" e Copiar link. Cartão **Progresso Geral** (%, totais, "Minimizar todos", alternância **Por etapas / Por datas**). Etapas recolhíveis com bolinha, barra e %. Cada tarefa é um cartão com título, 📅 data, botões Obs e Anexos e **status em pílula com menu** (Pendente, Em andamento, Concluído, N/A cinza, C/ Atraso laranja). N/A automático mostra a observação com o motivo (sem contador anterior, ou respostas do CRM).

## 5. Repetições do Radar: na demonstração, mostrar a versão enxuta
Registre cada item como "Ajuste proposto" na aba Especificação:
1. Etapa e grupo com o mesmo nome (Backoffice > Backoffice): remover o nível extra.
2. Transição contábil em 3 etapas (Backoffice, Implantação CS, Fechamento) e no módulo Transição: uma tarefa só, ligada ao processo.
3. Boas-vindas em 3 lugares (cartão, tarefa do Backoffice, etapa): um agendamento único; as tarefas só leem a data.
4. "Análise do Mapa" repetida por Contábil, Fiscal e DP: um grupo único ou status vindo dos aceites do Mapa.
5. "Liberação do Mapa de Inclusão" como tarefa manual: status vindo do módulo Mapa.
6. Revisões 30d e 60d como tarefas, mas o processo tem 3 revisões: alinhar com o Acompanhamento (pendência de TI).
7. Fiscal com 15 itens, 11 de "Se possuir apuração ICMS/PIS-COFINS - Analise SPED…": agrupar em "Análise SPED Fiscal" com subitens condicionais.
8. Todas as tarefas com a mesma data (a âncora): prazo por etapa (cadastros e mapa em até 2 dias, 1ª revisão aos 30 dias).
9. N/A ocupa cartão inteiro e conta como 100%: recolher N/A em uma linha e mostrar "N/A (n)" fora do progresso. O resumo do Radar não fecha (Total 44, Concluído 1, Pendente 27, N/A fora da conta).
10. Último balancete em vários lugares (Backoffice, Implantação CS, Nova Transição, Cartão do Comercial): um item de documento só, na Transição, que alimenta os demais.

## O que fazer agora
Etapa 1, sem editar nada: compare o HTML atual com este prompt e me entregue (a) uma tabela do que já bate, está parcial e falta, por tela (Mapa, Transição, Ficha, menu/tema); (b) o plano de troca de paleta; (c) a divisão em arquivos. Pare e espere meu OK antes de editar.
Se o print escuro do Mapa de Inclusão não estiver em `referencias/`, avise e use o que está descrito aqui.
