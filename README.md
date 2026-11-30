# Jornada do Cliente · Radar Contplan (demonstração)

Demonstração interativa em HTML da jornada de uma empresa teste ("Empresa Teste Ltda"), do onboarding ao offboarding, para validação com a gestão e posterior implementação no Radar pela TI.

- **Dados fictícios.** Nada é enviado a lugar nenhum: tudo roda no navegador.
- Visual com os tokens do Radar (shadcn/Tailwind), tema claro e escuro.
- Regras de trabalho e decisões do projeto: `CLAUDE.md`.
- Diagnóstico da reestruturação: `AUDITORIA_ETAPA1.md`.
- Para retomar o trabalho em outra conta: `CONTINUIDADE.md`.
- Índice das referências: `referencias/LEIA-ME.md`.

## Como abrir
Dê dois cliques em `index.html`. Não precisa de internet nem de servidor. Se preferir um servidor local:

```bash
npx serve .
```

## Estrutura
```
index.html            telas (menu lateral e páginas)
css/styles.css        tokens do Radar e estilos
js/state.js           dados fictícios e regras derivadas (estado único)
js/*.js               uma tela por arquivo (nav, jornada, onboarding, mapa, transicao, acompanhamento, diario, offboarding, spec…)
fonts/, vendor/       fontes e bibliotecas locais (funciona offline)
referencias/          materiais de origem (contexto, prompts, guias)
tests/roteiro.js      roteiro automático da Vanessa (Playwright)
tools/                gera a versão de arquivo único para publicação
```

## Testar
Requer Node e Playwright com o Chromium instalado.

```bash
node tests/roteiro.js index.html /tmp/capturas
```

O resultado oficial é a última linha (`RESULTADO: APROVADO` ou `RESULTADO: REPROVADO`) e o código de saída: 0 quando aprovado e 1 quando reprovado. O roteiro reprova se houver qualquer `FALHA`, erro de JavaScript na página, execução interrompida ou total de verificações diferente do previsto (constante `ESPERADO` no início do arquivo). Bloqueios esperados usam `expectBloqueio`, que só passa se a mensagem apareceu **e** nada foi gravado.

Para provar que o roteiro sabe reprovar (deve terminar REPROVADO, com código 1):

```bash
node tests/roteiro.js index.html /tmp/capturas --autoteste
```

## Gerar o arquivo único (publicação)
```bash
python3 tools/build-publicacao.py
```
Gera `dist/jornada-do-cliente.html`: a demonstração inteira num arquivo só, para publicar como artefato no Claude. Fica versionado no repositório. Para abrir no computador com a aparência completa (fontes locais e Fluxograma), use o `index.html`.
