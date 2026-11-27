#!/usr/bin/env python3
"""Gera dist/jornada-do-cliente.html: a demonstração em um único arquivo para publicar
como página no claude.ai. O projeto continua sendo editado em index.html, css/ e js/.
Diferenças do pacote publicado: fontes pelo Google Fonts (em vez de fonts/) e Mermaid
desenhado pelo próprio claude.ai (sem vendor/mermaid.min.js)."""
import re, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
html = (root / 'index.html').read_text(encoding='utf-8')
css = (root / 'css/styles.css').read_text(encoding='utf-8')
css = re.sub(r'/\* @local-fonts-begin \*/.*?/\* @local-fonts-end \*/', '', css, flags=re.S)
body = re.search(r'<body>(.*?)<script src=', html, re.S).group(1)
srcs = re.findall(r'<script src="(js/[^"]+)"></script>', html)
js = '\n'.join(f'/* ---- {s} ---- */\n' + (root / s).read_text(encoding='utf-8') for s in srcs)
theme = re.search(r'<script>(/\* tema.*?)</script>', html, re.S).group(1)
page = f'''<title>Jornada do Cliente</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Manrope:wght@500;600;700;800&display=swap">
<script>{theme}</script>
<style>
{css}
</style>
{body}
<script>
{js}
</script>
'''
out = root / 'dist' / 'jornada-do-cliente.html'
out.parent.mkdir(exist_ok=True)
out.write_text(page, encoding='utf-8')
print(out, len(page)//1024, 'KB')
