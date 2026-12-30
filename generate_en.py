"""Regenerate English static pages after editing Spanish sources. Requires lxml."""
from pathlib import Path
from lxml import html
import re
from urllib.parse import urlsplit
dist=Path(__file__).parent/'dist'
script=(dist/'studio.js').read_text()
def mapping(name):
    line=re.search(r'const '+name+r'=\{([^}]+)\}',script)[1]
    return dict(re.findall(r"'?([\w-]*)'?:'([^']+)'",line))
routes=mapping('routes')
topics=mapping('topics')
assert len(routes)==8
labels={'Menú':'Menu','Cerrar':'Close','Comparación de tamaños de letra':'Accessibility comparison','ACC · Accesibilidad':'ACC · Accessibility','Demostración de ACC en un teléfono':'ACC phone demo'}
(dist/'en').mkdir(exist_ok=True)
for src in dist.glob('*.html'):
    doc=html.fromstring(src.read_bytes().decode())
    page=doc.find('body').get('data-page')
    head=doc.find('head')
    for old in head.xpath('link[@hreflang]'): head.remove(old)
    for lang,url in [('es','/'+page),('en',routes[page])]:
        head.append(html.Element('link',rel='alternate',hreflang=lang,href='https://marinosystems.org'+url))
    def write(path):
        path.write_text(html.tostring(doc,encoding='unicode',doctype='<!doctype html>'))
    write(src)
    doc.set('lang','en')
    head.find('title').text=doc.find('body').get('data-english')+' | Marino Systems'
    meta=head.find('meta[@name="description"]')
    meta.set('data-es',meta.get('content'))
    meta.set('content',meta.get('data-english'))
    for n in doc.xpath('//*[@data-en]'):
        assert not len(n)
        n.set('data-es',n.text or '')
        n.text=n.get('data-en')
    for n in doc.xpath("//noscript"): n.text="Email us at contacto@marinosystems.org."
    for n in doc.xpath('//*[@id="draft"]'): n.text="Email"
    for n in doc.xpath('//img[@data-alt-en]'): n.set('alt',n.get('data-alt-en'))
    for n in doc.xpath('//*[@aria-label]'):
        label=n.get('aria-label')
        n.set('aria-label',labels.get(label,label))
    for n in doc.xpath('//*[@id="lang"]/button'): n.set('aria-pressed',str(n.get('lang')=='en').lower())
    for n in doc.xpath('//a[starts-with(@href,"/")]'):
        path=urlsplit(n.get('href'))
        url=routes[path.path[1:]]
        if path.query: url+='?topic='+topics[path.query.split('=')[1]]
        if path.fragment: url+='#'+('careers' if path.fragment=='trabajo' else path.fragment)
        n.set('href',url)
    write(dist/(routes[page].lstrip('/')+('index' if not page else '')+'.html'))
