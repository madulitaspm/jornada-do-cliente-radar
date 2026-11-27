Fluxo real da Jornada do Cliente, contado pela Maria Machado (Operações do cliente, quem faz a implantação). **Ele corrige a ordem e os responsáveis que você assumiu antes.** Onde houver conflito com o HTML ou o CLAUDE.md, vale este texto. Ela vai enviar o arquivo do fluxo; confira com ele quando chegar. Dados fictícios.

## Quem faz o quê
- **Comercial**: assina o contrato e passa as informações da empresa para a implantação.
- **Operações do cliente (Maria)**: confere, cadastra e conduz toda a implantação até a transição e os acessos.
- **Sucesso do Cliente (Nicole)**: reunião de boas-vindas, acompanhamento e tentativa de reverter saída.
- **Sallin**: aprova o mapa de Agile e Outsourcing.
- **Gestores e supervisores**: aprovam o mapa e dão ciência no questionário de boas-vindas.

## Fluxo em ordem
1. **Contrato assinado → Comercial repassa** o Cartão do Comercial para Operações.
2. **Conferência**: Operações confere o cartão e busca o que falta (IE, IM e outros).
3. **Cadastro nos sistemas**: Athenas, depois volta ao Radar e usa **Confirmar no Radar** (só então a empresa fica vinculada). Também cadastra a empresa no **Tarefa** e no **Agidesk**. São só os cadastros da empresa; os usuários vêm depois. Mostrar os 3 como itens do checklist, cada um com status.
4. **Mapa de Inclusão**: Operações confere os dados no mapa e **espera 1 dia** para as informações subirem.
   - **Smart**: libera direto para aprovação dos gestores.
   - **Agile ou Outsourcing**: baixa o mapa e envia por e-mail ao **Sallin**, que aprova e às vezes registra considerações para a empresa. Depois disso o mapa é liberado.
   - Em seguida Operações baixa o mesmo mapa e **posta na intranet** (registro da entrada da empresa).
   - **Gestores e supervisores aprovam**; só então o mapa fica visível para todos os colaboradores.
5. **Transição contábil (em paralelo, durante a espera de 1 dia do mapa)**: cria nova transição, tipo **Entrada**, preenche e envia e-mail à contabilidade anterior, com a empresa em cópia, formalizando que a Contplan assume a empresa a partir da competência X e pedindo os documentos. É um **processo diário** até a contabilidade anterior informar um prazo de entrega. Depois a Operações acompanha o recebimento.
6. **Questionário de boas-vindas (antes da reunião)**: assim que a data da reunião está marcada, a empresa recebe um questionário técnico com perguntas de todas as áreas. Ao ser preenchido e confirmado, chega à Contplan. **Proposta**: ao receber, aparece em cada gestor um **pop-up fixo no centro da tela** para confirmar "estou ciente". Mostrar como ajuste proposto ao Radar.
7. **Reunião de boas-vindas (Nicole)**: apresenta a empresa às áreas e a Contplan à empresa. Geralmente já fica marcada a data do treinamento das plataformas.
8. **Treinamento das plataformas**: se não ficou marcado, Operações contata o cliente, vê a disponibilidade e marca. Registrar data e realização.
9. **Checklist de permissões**: depois do treinamento, envia o link (por e-mail) para o cliente preencher. Ao receber, Operações faz o cadastro e **envia os acessos separadamente, um e-mail por usuário**. (A proposta do formulário por link continua valendo; este passo manual de cadastro e envio por usuário deve aparecer na demonstração.)
10. **Pós-entrada (Operações)**: verifica se as áreas precisam de mais documentos, acompanha a transição contábil e confere se o cliente cumpre os prazos, como **informar a distribuição de lucros até o dia 5 de cada mês**.
11. **Acompanhamento de 90 dias**: 3 revisões (ver abaixo).
12. **Diário do Cliente**: registro das informações das revisões e de ocorrências (ex.: cliente com mais de 8 anos de Contplan reclamando de erro).
13. **Saída**: quando o cliente decide sair, Nicole tenta negociar; se não consegue, inicia o **Offboarding**.

## Acompanhamento e revisões (regra por célula)
- **Agile e Outsourcing**: 3 revisões em 90 dias. Cada revisão é uma **reunião em que as áreas mostram ao cliente o trabalho feito no mês**.
- **Smart**: tem acompanhamento, mas **mais simples**; foco em adaptação e experiência do cliente, sem as reuniões de revisão.
- **Calendário por competência (importante)**: a Contplan trabalha por competência de processamento. Empresa que entra em dezembro/2026 tem a 1ª revisão no **fim de janeiro ou início de fevereiro**, porque em janeiro/2027 se processa dezembro/2026. A data das revisões deve ser calculada pela competência de entrada, não por 30/60/90 dias corridos.
- **Painel de acompanhamento das revisões** dentro do Onboarding, porque são muitas empresas: por empresa, revisão 1, 2 e 3, data prevista pela competência, status, responsável. Ela tem um HTML com a ideia e vai enviar; use-o como base quando chegar.
- **Durante cada revisão registrar**: o **branding da empresa** (organizada ou não, sem funcionários, holding, outros perfis e situações) e os pontos levantados.
- **Ata da revisão (ideia)**: anexar a ata e uma **skill lê a ata e separa** o que o cliente trouxe, o que a operação ficou de fazer e o que a empresa se comprometeu a fazer. Mostrar como proposta, com o resultado salvo no Diário.

## Corrija o que já havia sido assumido
- A transição **não** vem depois do mapa; ela começa **durante a espera de 1 dia**.
- Faltavam: conferência de IE/IM, cadastro no Tarefa e no Agidesk, postagem na intranet, aprovação por gestores e supervisores antes de liberar a todos, questionário de boas-vindas e pop-up de ciência, e envio dos acessos um a um.
- O cadastro e a implantação são feitos por **Operações**, não por Sucesso do Cliente.
- Smart e Agile/Outsourcing têm acompanhamentos diferentes.
- A data das revisões é por competência.

## A validar
- Quem agenda o treinamento quando não ficou marcado na reunião (parece ser Operações).
- Se o pop-up de ciência dos gestores é só para empresa nova ou vale para outros avisos.
- Detalhes do Tarefa e do Agidesk (o que se cadastra em cada um).
- Como a skill da ata roda no Radar (anexo, quem aciona, onde salva).
- Prazo para os gestores aprovarem o mapa.

## O que fazer agora
Etapa 1, sem editar nada: (a) monte a nova sequência de telas e marcos com base neste fluxo e diga o que muda em relação ao HTML atual; (b) o que muda no `state.js` (3 cadastros, aprovação por Sallin e por gestores, intranet, questionário de boas-vindas e ciência, revisões por competência, branding, Smart × Agile/Outsourcing); (c) o que precisa de decisão minha. Pare e espere meu OK.
