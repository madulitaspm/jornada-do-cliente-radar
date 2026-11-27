Complemento do Offboarding: **duas skills dentro do Radar**, já mostradas como implementadas na demonstração. Elas reforçam as melhorias 2, 3 e 4 do `PROMPT_OFFBOARDING_E_REVISOES.md` (pré-preenchimento, modelo de distrato pelas regras e distrato gerado do cartão). Dados fictícios. Padrão visual do Radar.

## Objetivo
A Maria só pesquisa o **nome da empresa**. O resto vem pronto, e o distrato sai em **PDF bonito**, no perfil certo, sem Word e sem consulta manual.

## Skill 1 · Preencher saída (cadastro e Receita)
**Entrada:** nome ou CNPJ digitado no campo de busca do Cartão de Saída (busca com sugestões).
**O que faz:**
1. Busca a empresa no cadastro do Radar (Cadastro de Clientes, dados do Athenas): razão social, CNPJ, endereço, célula, serviços, regime.
2. **Valida na Receita Federal** a situação cadastral, razão social, endereço e quadro societário (sócios e administradores).
3. Identifica **grupo econômico** (lista as empresas do grupo para marcar quais saem) e **filiais** (matriz e filiais com CNPJs, para marcar quais saem).
4. Identifica se é **Smart vinda do Zani**.
5. Puxa dos **Contatos** do Radar o contato e o **e-mail do sócio** que assina. Se não houver contato, avisa e deixa o campo para digitar.
6. Preenche o formulário e **marca a origem de cada campo** (Radar, Receita, Contrato Social). Onde Radar e Receita divergem, mostra um **alerta de divergência** com os dois valores, e a pessoa escolhe qual vale antes de continuar.
7. Calcula as **datas** (solicitação, aviso prévio de 60 dias, data de saída, última competência) e os **prazos dos setores** (Societário e Fiscal até a saída, DP +20 dias, Contábil +60 dias).

**Na demonstração:** botão "Preencher com a skill" com uma animação curta de etapas (buscando cadastro, validando na Receita, procurando contatos) e o resultado fictício, incluindo um exemplo com divergência e um exemplo de grupo com filiais.

## Registro da solicitação (no mesmo formulário)
Para efeito de registro, o formulário guarda:
- **Quem solicitou** (nome, cargo, e-mail ou telefone).
- **Por onde foi formalizado**: e-mail, WhatsApp, reunião, telefone, carta ou Agidesk (lista).
- **Data e hora** da solicitação e **anexo ou evidência** (e-mail, print, ata).
- **Quem registrou** (usuário logado, automático) e **quando**.
Fica no histórico do Cartão de Saída e no Diário do Cliente, e ajuda a provar a data da solicitação (diferente da data de saída).

## Skill 2 · Gerar distrato
**Entrada:** o Cartão de Saída preenchido e confirmado.
**O que faz:**
1. **Escolhe o perfil/modelo** pelas regras: **Smart**; **Ágil/Outsourcing com aviso prévio cumprido**; **Ágil/Outsourcing sem aviso cumprido** (multa de 1 honorário). **Smart vinda do Zani** usa o tratamento específico. A pessoa só confirma.
2. **Elabora o distrato** com os dados do cartão: razão social, CNPJ, endereço, sócio e CPF, data de saída, data de assinatura do contrato com a Contplan, data da solicitação e condição do aviso (modelos Ágil/Out).
3. **Gera um distrato por empresa que sai** (grupo), com matriz e filiais identificadas e CNPJs corretos, em lote.
4. Entrega **PDF pronto e bonito**: A4, identidade visual da Contplan, cabeçalho e rodapé, nome do arquivo `[DATA DE SAÍDA] - [EMPRESA]`, área de assinatura. Pré-visualização na tela e botão **Baixar PDF**.
5. Envia para assinatura (Idea Signer, como proposta) e registra o status "enviado, aguardando assinatura" com contagem de dias.

**Na demonstração:** pré-visualização do PDF em tela cheia (HTML em A4 com CSS de impressão), com os três perfis. **Não invente o texto jurídico.** Use blocos com títulos de cláusulas e o texto marcado como "[texto do modelo Contplan]", até a Maria enviar os 3 modelos em Word. O PDF baixável pode usar a impressão do navegador.

## Regras de segurança e rastreabilidade
- A skill **sugere, a pessoa confirma**. Nada é enviado para assinatura sem confirmação.
- Mostrar a origem de cada dado e **resolver divergências antes de gerar**.
- **Log de execução** de cada skill: quem rodou, quando, com que dados e o que foi gerado. Cada versão do distrato fica guardada.
- CPF mascarado na tela e completo só no documento.
- Quem pode rodar: Sucesso do Cliente. Quem valida a saída: Vanessa.
Registrar tudo isso na Especificação como **propostas ao Radar**: quem aciona, de onde vêm os dados, o que é gravado, quem aprova.

## A validar
- Os dados públicos da Receita trazem o CPF dos sócios **mascarado**; o CPF completo precisa vir do Athenas ou do contrato social. Confirmar a fonte.
- De onde o Radar consulta a Receita (serviço público, contratado ou o próprio Athenas).
- Onde ficam os contatos do sócio no Radar (aba Contatos do Cadastro de Clientes) e se o e-mail do sócio que assina está identificado.
- Os 3 modelos de distrato em Word e o modelo do Zani (a Maria envia).
- Se o Idea Signer tem API para envio.
- Quem arquiva o distrato assinado e onde.

## O que fazer agora
Etapa 1, sem editar nada: (a) como as duas skills e o formulário entram no Cartão de Saída e o que muda no `state.js`; (b) como será a pré-visualização do PDF; (c) o que precisa de decisão minha. Pare e espere meu OK.
