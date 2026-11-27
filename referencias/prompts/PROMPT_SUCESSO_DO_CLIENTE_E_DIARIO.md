Complemento: o que a aba **Sucesso do Cliente** do Cadastro de Clientes faz no Radar real (lida em 25/11/2026) e como ela se encaixa na Jornada. Inclui uma regra nova para a **Especificação da TI**. Dados fictícios. Padrão visual do Radar.

## Regra nova para a Especificação da TI
**O Diário do Cliente é para todos**: qualquer pessoa da Contplan, de qualquer área, pode consultar e registrar nele. Registrar na aba Especificação, na ficha do Diário: quem vê (todos), quem edita (todos, com autoria e data em cada registro), de onde vêm os dados (registros manuais, revisões, ata resumida, alertas) e quem pode apagar (a validar). Reforçar isso também na demonstração: o Diário aparece no menu para todos os perfis e cada registro mostra autor, área e data.

## O que a aba é (Radar real, `Cadastro de Clientes → Sucesso do Cliente`)
**Para que serve:** monitorar o risco dos clientes **já ativos**, mostrando primeiro quem mais precisa de atenção, para o Sucesso do Cliente agir **antes** de o cliente reclamar.
Três sub-abas: **Indicadores**, **Ranking de Risco IA** e **Alertas**.

**Indicadores** (ranking por cliente matriz, pior índice primeiro, janela dos últimos 3 meses):
- Índice SC (0 a 10) calculado a partir de: **Risco IA**, **Balancete**, **Cronograma** (% no prazo por área: F, C, D), **Impostos**, **Auditoria da Folha** e **Docs Athenas** (documentos recebidos sobre esperados).
- Resumo: 970 matrizes ativas, só **45** com índice calculado, **0** críticas (índice abaixo de 5), índice médio 7,7. Filtro por célula e por grupo econômico.

**Ranking de Risco IA:** o score de risco (IA) já usado no Painel do Gestor, de maior para menor risco, com mínimo de 3 atendimentos no período. Pode ser filtrado por setor e período. Hoje, no período filtrado, nenhum cliente atingiu o mínimo.

**Alertas** (detectados automaticamente todo dia, sem alterar o índice): 410 no filtro atual, entre **Recorrência IA** (264, o mesmo tema se repetindo em avaliações de IA com nota baixa, ex.: demora entre respostas, erro apontado pelo cliente, documento descartado ou reemitido) e **Auditoria Folha** (146, nota baixa em meses seguidos). Cada alerta tem tipo, descrição, data e status (Pendente, Tratado, Descartado).

## Onde ela se encaixa na Jornada
- **Onboarding e acompanhamento (primeiros 90 dias):** o Índice SC quase não existe para empresa nova (só 45 de 970 têm dado). Falta um sinal de saúde para quem acabou de entrar. O **semáforo de saúde do onboarding** já proposto cobre essa lacuna e deve usar a **mesma linguagem visual** (cor, escala, filtros) da aba.
- **Passagem de bastão:** ao encerrar o 3º ciclo, a empresa entra no monitoramento desta aba. Mostrar essa transição na ficha ("agora acompanhada no Índice SC").
- **Diário do Cliente:** os alertas e os registros das revisões ajudam a alimentar o Diário, que é para todos. Mostrar "criar registro no Diário" a partir de um alerta.
- **Offboarding:** o risco e os alertas ajudam a antecipar saídas; o motivo da saída padronizado alimenta a aba **Churn**.
- **Cartão do Comercial e Particularidades:** a aba Particularidades está vazia hoje (0 de 1.747). Preencher a partir do cartão ao fim do onboarding.

## Ajustes na demonstração
1. Criar na Jornada dos Clientes um bloco **Saúde da carteira** que reúne: semáforo do onboarding (empresas novas) e Índice SC (empresas ativas), com o mesmo componente visual.
2. Na ficha da empresa, mostrar a etapa em que ela está: *onboarding com semáforo* ou *ativa com Índice SC*, e o atalho para o Diário.
3. Mostrar um **alerta de exemplo** (fictício) na ficha ("recorrência: demora entre respostas, 3x em 90 dias") com botões Tratar, Descartar e Registrar no Diário.
4. Tela do Diário com autoria visível e filtro por área.

## A validar
- Como é calculado o Índice SC e o peso de cada componente.
- De onde vem o Risco IA (atendimentos avaliados) e se o Diário entra nesse cálculo.
- Quem trata os alertas e em quanto tempo.
- Por que só 45 de 970 matrizes têm índice calculado.
- Se o Diário já existe com visão para todos ou hoje tem restrição por setor.

## O que fazer agora
Etapa 1, sem editar nada: (a) como o bloco Saúde da carteira e o Diário entram na demonstração e o que muda no `state.js`; (b) como o semáforo do onboarding e o Índice SC compartilham o visual; (c) o que precisa de decisão minha. Pare e espere meu OK.
