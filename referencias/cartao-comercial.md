Ajuste do **Cartão do Comercial** na demonstração "Jornada do Cliente". Dados fictícios. Isto complementa o que você já recebeu; use o tema do Radar já definido.

## Como é no Radar real (visto em 24/11/2026)
Na lista de Implantações, o ícone "i" ("Ver informações do comercial") abre um painel "CRM Comercial" com o que o comercial preencheu ao abrir o prospect. Blocos, na ordem:
1. **Empresa**: razão social, CNPJ, situação cadastral, natureza jurídica, endereço, filiais ativas.
2. **Contato principal**: nome, cargo, e-mail, celular.
3. **Documentos**: "Cliente já enviou os documentos?", contrato social, cartão CNPJ, certificado digital (e-CNPJ) e último balancete, cada um com anexo ou "pendente".
4. **Questionário cadastral**: IRPF dos sócios pela Contplan, licitações, segmento, regime de apuração, tem contador anterior (+ dados), previsão de novas filiais, CNPJ fora de Porto Alegre, sócios com acesso às plataformas, expectativas, contatos por área (Diretoria, Financeiro, Fiscal, Contábil, Societário).
5. **Questionário interno**: observações sobre fatos relevantes, nº de funcionários, observações financeiras, e-mail e telefone do financeiro, e o bloco **Operacional**: fonte/origem do cliente, é de algum grupo (e se o grupo pertence à Contplan, nome), **"Empresa constituída pela Contplan? (criada desde o início pela Contplan)"**, terá reunião técnica, modalidade do contrato, ERP, prazo do balancete, terá book (e prazo), responsabilidade da DCTFWeb, contador anterior (nome e e-mail), sistema próprio.
6. **Cobrança e contrato**: serviços contratados, tributação, início dos trabalhos, mensalidade total, valor por matriz, filial e DP por vida, folha de doméstica, implantação (valor ou "Sem implantação"), vencimento dos honorários, 13º, sócio que assina, contrato assinado, célula de trabalho, serviços extras, observações do comercial. No fim, o texto dos honorários do contrato (com botão Copiar) e os documentos enviados pelo cliente.

## O que muda de uma empresa para outra (7 cartões lidos)
- **Empresa nova completa** (ex.: Editora Impacta, do grupo Portorrol): todos os 6 blocos preenchidos.
- **Empresa nova enxuta** (ex.: Dudeklanda, Gayer): só serviços, implantação (R$ 2.000 ou sem), célula (Agile, Smart ou Outsourcing), ERP e DCTFWeb; o resto vazio.
- **Nova filial de cliente existente** (ex.: Alamos, Vitadoc, RBG): cartão quase vazio; origem "Já é cliente, nova filial"; título "CADASTRO DE NOVA FILIAL – …".
- **Colaboradora da Contplan** (ex.: Queiroz): modalidade "Sem resposta", balancete anual, origem "Colaboradora da Contplan".
- **Constituída pela Contplan**: nos 7 lidos todos responderam "Não". Ainda não vi um "Sim"; não inventar regra. Registrar em "A validar".

## Problemas de qualidade vistos (mostrar na demonstração e registrar na Especificação)
- ERP como "." ou "0"; telefone no campo de e-mail; "Não informado" em expectativas e observações em quase todos.
- Texto de honorários citando outra empresa do grupo (cobrança da implantação feita na empresa-mãe).
- Cartão de nova filial quase vazio, sem herdar nada do cliente já existente.

## Ajustes a fazer na demonstração
1. **Recriar o Cartão do Comercial** como painel lateral aberto pelo ícone "i" na lista de Implantações, com os 6 blocos acima e dados fictícios.
2. **Quatro tipos de cartão** na demonstração, cada um com um exemplo na carteira: empresa nova completa, empresa nova enxuta, nova filial e colaboradora Contplan. A Empresa Teste usa o completo.
3. **Destacar as particularidades** no topo do cartão e da ficha: constituída pela Contplan (sim/não), grupo, contador anterior, reunião técnica, book e prazo, DCTFWeb, célula, implantação com ou sem cobrança, ERP, sistema próprio. Quem recebe a empresa vê de cara o que ela tem que outra não tem.
4. **Nova filial herda** os dados da empresa-mãe (contatos, ERP, regime, acessos) e só pede o que é novo.
5. **Campos obrigatórios** para o comercial enviar ao Radar, com validação (ERP válido, e-mail e telefone em campos separados, expectativas e observações não vazias) e retorno ao Comercial do que veio incompleto.
6. **Ligar o cartão aos marcos**: as particularidades alimentam o Mapa de Inclusão (célula, grupo), a Transição de entrada (contador anterior), o Cadastro de Acessos (sócios com acesso) e o Acompanhamento (expectativas, book).
7. **Especificação para a TI**: listar cada campo, quem preenche (Comercial), quem lê (CS, Operações), de onde vem (CRM) e qual regra de obrigatoriedade.

## A validar
- O que muda no processo quando "constituída pela Contplan" = Sim (provável: sem contador anterior e sem transição; confirmar).
- Quais campos são obrigatórios por tipo de cartão.
- Se a nova filial deve herdar do cadastro da empresa-mãe automaticamente.

## O que fazer agora
Etapa 1, sem editar nada: diga como o cartão atual do HTML será refeito, que campos novos entram no `state.js`, e o que precisa de decisão minha. Pare e espere meu OK.

## Renomear a tela "Carteira"
Trocar **"Carteira"** por **"Jornada dos Clientes"** no menu lateral, no título da tela, nos botões, nos textos da demonstração e na Especificação. Motivo: o Radar já tem "Cadastro de Clientes", "Implantações" e "Meu Painel", e a tela acompanha o cliente da entrada até a saída, com a próxima ação e quem está com a bola. No CLAUDE.md, a prioridade 8 passa a se chamar "Jornada dos Clientes". Procure por "Carteira" em todo o código para não sobrar nenhuma ocorrência. Exceção: "carteira ativa" (fim do onboarding) é outro conceito e pode ficar.
