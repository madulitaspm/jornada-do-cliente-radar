Ajuste da tela de Onboarding da demonstração "Jornada do Cliente". Hoje ela está bagunçada: a página mistura título, ações, dois cartões, acessos, as abas da ficha e vários textos explicativos, e o checklist do Radar repete as mesmas tarefas em várias etapas. Use `referencias/SUGESTOES_ONBOARDING_CS.md` como base (pesquisa de boas práticas de Sucesso do Cliente). Dados fictícios. Mantenha o tema do Radar já definido.

## Reorganizar a ficha da empresa (de cima para baixo)
1. **Cabeçalho**: empresa, CNPJ, célula, modelo, data âncora, responsável atual, **próxima ação + prazo + quem está com a bola** (Contplan ou cliente) e **semáforo de saúde** (verde, amarelo, vermelho) com os motivos.
2. **Linha do tempo de 6 marcos**, só um aberto por vez: (1) Entrada e cadastro, (2) Mapa de Inclusão, (3) Boas-vindas, (4) Treinamento e acessos, (5) Transição de entrada (só se houver contador anterior; senão "Não se aplica"), (6) Acompanhamento 30/60/90 e encerramento. Cada marco mostra responsável, prazo, status e quem espera quem.
3. **Checklist enxuto agrupado por marco.** N/A recolhido numa linha ("N/A (4)") e fora do progresso. Nada duplicado: boas-vindas, transição, mapa e acessos mostram o status do módulo próprio, não tarefas paralelas.
4. **Histórico e Diário da empresa** no fim da página.
Os módulos já pedidos (Mapa, Transição, Cadastro de Acessos, Diário) continuam sendo telas próprias, ligadas ao marco correspondente.

## Mapeamento com as etapas reais do Radar (registrar na Especificação)
Backoffice → marcos 1, 2 e parte do 4 · Boas Vindas → 3 · Implantação CS → 3, 4 e 6 · Implantação DP, Fiscal e Contábil → tarefas técnicas dentro dos marcos 4 a 6 · Fechamento → 6. As abas do painel (Dashboard, Implantações, Fluxo, Cascata, Etapas, Grupos, Atividades) ficam como no Radar.

## Regras novas a mostrar na demonstração
- **Aguardando Contplan × aguardando cliente** em cada empresa e em um filtro da carteira. Exemplos: formulário de acessos não preenchido, documentos da transição pendentes (cliente); mapa sem aceite, cadastro sem confirmação (Contplan).
- **Semáforo de saúde** por sinais, com limites configuráveis na Especificação (a calibrar com a Vanessa): boas-vindas ou treinamento sem data, formulário não preenchido há N dias, documentos pendentes, tarefa atrasada, reclamação aberta no Diário, conclusão baixa aos 30 dias (N/A fora da conta).
- **Boas-vindas registram 3 combinados**: o que o cliente espera, quem é o responsável pelo envio de documentos e as datas das revisões. Aparecem no cartão da empresa.
- **Cartão do Comercial** com campos novos: motivo da contratação, expectativas, promessas feitas, decisor e contatos, particularidades. Campos obrigatórios para a empresa entrar no Radar, com retorno ao Comercial do que veio incompleto.
- **Revisões com critério**: Revisão 1 (30 dias) = acessos funcionando e documentos chegando pelo Portal; Revisão 2 (60 dias) = um ciclo de processamento fechado; Revisão 3 (90 dias) = decidir encerrar ou estender com critérios de saída (usa as plataformas, envia documentos sem ajuda, sem pendência crítica, sem reclamação aberta). Extensão exige motivo, responsável e próxima revisão.
- **Encerramento do onboarding**: resumo do cliente (particularidades, contatos, combinados), pesquisa de satisfação do onboarding e passagem para a carteira ativa, com o Diário continuando.
- **Dashboard do Onboarding** com: empresas por semáforo, aguardando cliente × aguardando Contplan, tempo médio de cadastro e mapa (meta de 2 dias), boas-vindas sem data, % de onboardings concluídos.

## Tudo isso entra como proposta
Marque na aba Especificação o que é ajuste proposto ao Radar e o que já existe. Os limites do semáforo e o cálculo de "tempo até o primeiro valor" ficam em "A validar" com a Vanessa e a TI.

## O que fazer agora
Etapa 1, sem editar nada: (a) diga como a tela de Onboarding do HTML atual será reorganizada nesses 4 blocos e o que sai dela; (b) o que muda no estado (`state.js`) para guardar marcos, semáforo, "quem está com a bola", combinados e critérios de revisão; (c) o que precisa de decisão minha antes de começar. Pare e espere meu OK.
