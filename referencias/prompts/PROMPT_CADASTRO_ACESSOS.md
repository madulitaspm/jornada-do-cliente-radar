Novo requisito para a demonstração "Jornada do Cliente": o **Cadastro de Acessos por formulário via link**. Ele substitui a planilha "Checklist das Permissões de Acesso", que hoje é enviada por e-mail, preenchida e devolvida. Use os dois arquivos em `referencias/`: `Fluxo_do_Cadastro_de_Acessos.html` (fluxo e especificação) e `CHECKLIST_PERMISSOES_DE_ACESSO.xlsx` (campos). Os dados da demonstração seguem fictícios.

## Onde entra na jornada
Depois do treinamento das plataformas. A data do treinamento costuma ser marcada na própria reunião de boas-vindas, mas às vezes fica sem data e ninguém volta ao cliente para marcar. Então:
- Mostrar a data do **treinamento** junto com a das boas-vindas: mesma data na ficha, no cartão e na carteira, com remarcar.
- Sem data: "A agendar" e próxima ação "Contatar o cliente para marcar o treinamento". Quem agenda quando não saiu marcado é ponto a validar.

## O que o cliente precisa viver
Receber um link, preencher e pronto. Sem e-mail de volta e sem planilha. Chega direto no onboarding da empresa.

## Fluxo (conforme o Fluxo_do_Cadastro_de_Acessos.html)
1. Treinamento realizado.
2. Operações clica **Gerar link** no onboarding da empresa. O link já leva razão social e CNPJ; o cliente nunca digita a empresa.
3. Operações envia ao cliente (WhatsApp ou e-mail).
4. Cliente abre o link, confere a empresa, cadastra os usuários e envia.
5. O Radar confere o token, valida, grava, gera protocolo e anexa ao onboarding.
6. Operações confere. Se estiver errado, **pede ajuste**: o mesmo link volta a receber e o cliente corrige e reenvia. Se estiver certo, cria os acessos, envia as orientações e conclui. O link fecha.

Estados: Link enviado → Link aberto → Recebido → Em conferência → Pendente de ajuste ⇄ Em conferência → Concluído. Dentro de Concluído, separar **Acessos criados** e **Orientações enviadas** (data e canal de cada um).

## Campos do formulário (planilha + proposta juntas)
- Quem está preenchendo (na planilha: "Responsável pela liberação").
- Por usuário: nome, cargo, e-mail, telefone, **empresas de acesso (em caso de grupo)**, observações.
- Plataformas por usuário: **Athenas** (recebimento dos documentos), **Agidesk** (atendimento, chamados), **Portal do Cliente** (envio dos documentos).
- **Permissões por área**, por usuário: DP, Contábil, Fiscal, Financeiro, Societário.
- **Responsável pelo envio de documentos**: obrigatório, ao menos um.
- Consentimento LGPD.
- Validações: e-mail válido e sem repetição; ao menos uma plataforma por usuário; ao menos um responsável por documentos.

Lacunas entre os dois materiais, para registrar na Especificação: a proposta do Fluxo não tem permissões por área nem empresas do grupo (a planilha tem); a planilha não tem telefone nem responsável pelo envio de documentos (o processo exige).

## O que implementar na demonstração (Empresa Teste)
1. **Treinamento** no cartão da reunião do Onboarding: data, "A agendar", remarcar, registrar como realizado.
2. Bloco **Acessos** na ficha, com botão **Gerar link**, habilitado só depois do treinamento realizado. Gerar de novo devolve o MESMO link ativo, sem duplicar. Botões Copiar link e Revogar.
3. Botão **"Abrir como cliente"**: mostra o formulário como o cliente vê, em página pública, com a empresa fixa no topo e não editável. Ao enviar: protocolo `ACE-2026-nnnnnn`, mensagem de recebido e estado **Recebido**. O formulário usa a identidade Contplan (azul-marinho e laranja, como no arquivo do Fluxo); as telas internas seguem o tema do Radar.
4. Na visão interna: avisos "Cliente abriu o link" e "Cliente enviou os dados"; bloco com usuários, plataformas, permissões, responsável por documentos e histórico (quem mudou, quando). Ações: **Em conferência**, **Pedir ajuste** (com observação; o formulário reabre para o cliente), **Concluir** (marca Acessos criados e Orientações enviadas e fecha o link).
5. Enviar de novo enquanto está Recebido não duplica a solicitação. Abrir o link depois de Concluído mostra "link encerrado".
6. Efeitos nas outras telas: a carteira mostra a situação dos acessos e a próxima ação ("Contatar o cliente para marcar o treinamento", "Aguardar o cliente preencher", "Conferir acessos"); o checklist da ficha atualiza as tarefas de acessos; o roteiro de teste da Vanessa troca o item de acessos por este fluxo.
7. Remover da demonstração os 4 passos antigos de acessos (Treinamento, Checklist devolvido, Acessos criados, Orientações enviadas), que este fluxo substitui.

## Especificação para a TI (aba Especificação)
Trazer do Fluxo: seis rotas (gerar convite, revogar, registrar abertura [pública], receber solicitação [pública], consultar, atualizar status), quatro tabelas (`convite_acesso`, `solicitacao_acesso`, `solicitacao_usuario`, `solicitacao_historico`), token assinado pelo Radar com a empresa dentro, empresa sempre vinda do convite, validação no servidor, limite de tentativas e CORS, LGPD e perfis de acesso. Acrescentar ao corpo da solicitação os campos `companies` e `permissions` (DP, Contábil, Fiscal, Financeiro, Societário) por usuário. Decisões abertas: limite de dias do link (sugestão 30 sem uso), avisos ao abrir e ao enviar, etapa do onboarding ("Acessos às plataformas"), conteúdo do token, retenção dos dados, endereço de publicação e quem agenda o treinamento quando não saiu marcado. Manter a nota: nomes de rotas e tabelas são sugestão, ninguém acessou a API do Radar.

## O que fazer agora
Etapa 1, sem editar nada: compare o HTML atual com este prompt e me diga (a) o que da área de acessos já existe e será substituído, (b) onde cada peça nova entra (Onboarding, carteira, roteiro, Especificação), (c) o que precisa mudar no estado (`state.js`) para guardar treinamento, convite e solicitação. Pare e espere meu OK. Se o HTML do formulário do cliente existir em `referencias/formulario-acessos.html`, diga como pretende reaproveitá-lo.
