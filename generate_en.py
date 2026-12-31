"""Regenerate English static pages after editing Spanish sources. Requires lxml."""
from pathlib import Path
from lxml import html
import re, json
from xml.etree import ElementTree as ET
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
origin='https://marinosystems.org'
titles={
 '':('Accesibilidad digital y auditorías web','Digital accessibility and web audits'),
 'servicios':('Auditoría y remediación de accesibilidad','Accessibility audits and remediation'),
 'como-trabajamos':('Qué hacemos en una auditoría de accesibilidad','What we do in an accessibility audit'),
 'clientes':('Ejemplos interactivos de accesibilidad','Interactive accessibility examples'),
 'acc':('Botón ACC de accesibilidad','ACC accessibility button'),
 'nosotros':('Nosotros y nuestra historia','About us and our story'),
 'impacto-social':('Impacto social y accesibilidad para ONG','Social impact and accessibility for nonprofits'),
 'contacto':('Contacto y consultas sobre accesibilidad','Contact us about accessibility')
}
descriptions={
 '':('En Marino Systems auditamos sitios y aplicaciones, corregimos barreras en el código e integramos el botón ACC según las necesidades de cada proyecto.','Marino Systems audits websites and apps, fixes accessibility barriers in code and tailors the ACC button to each project.'),
 'servicios':('Pedí una auditoría de accesibilidad para tu sitio o aplicación. Podés recibir un informe o una demostración y decidir qué mejoras implementar.','Request an accessibility audit for your website or app. Get a report or a live walkthrough and decide which changes to implement.'),
 'como-trabajamos':('Conocé las cinco etapas de una auditoría de accesibilidad, desde la revisión de las páginas públicas hasta la entrega del código para tu equipo.','Explore our five steps, from reviewing public pages and discussing audit findings to delivering changes for your team to deploy.'),
 'clientes':('Probá qué pasa al agrandar la letra, leer un mensaje que se corta o elegir un turno sin distinguir colores. Compará cada pantalla antes y después.','Try changing a plan with larger text, reading a clipped message and finding an appointment without relying on color. Compare each screen before and after.'),
 'acc':('Probá el botón ACC y conocé cómo adaptamos sus controles de lectura, contraste y navegación después de auditar tu sitio o aplicación.','Try the ACC button and see how we tailor text size, contrast and navigation controls after auditing your website or app.'),
 'nosotros':('Conocé la historia de Marino Systems y cómo una dificultad al cambiar de plan desde el celular nos llevó a trabajar en accesibilidad digital.','Read how a frustrating experience changing a plan on a phone led Marino Systems to work on digital accessibility.'),
 'impacto-social':('Conocé nuestro compromiso con la participación de personas con discapacidad y las opciones de auditoría para organizaciones sin fines de lucro.','Learn about our commitment to involving people with disabilities and our accessibility audit options for nonprofit organizations.'),
 'contacto':('Contanos qué querés mejorar en tu sitio o aplicación. Consultá por auditorías, correcciones de accesibilidad o la integración del botón ACC.','Tell us what you want to improve on your website or app. Ask about accessibility audits, code fixes or integrating the ACC button.')
}
sitemap=ET.Element('urlset',xmlns='http://www.sitemaps.org/schemas/sitemap/0.9')
for src in sorted(dist.glob('*.html')):
    doc=html.fromstring(src.read_bytes().decode())
    page=doc.find('body').get('data-page')
    head=doc.find('head')
    for old in head.xpath('link[@hreflang or @rel="canonical"]|meta[starts-with(@property,"og:")]|script[@id="org-data"]'): head.remove(old)
    for attr,value in zip(['data-title','data-english'],titles[page]): doc.find('body').set(attr,value)
    meta=head.find('meta[@name="description"]')
    meta.set('content',descriptions[page][0])
    meta.set('data-english',descriptions[page][1])
    head.find('title').text=titles[page][0]+' | Marino Systems'
    canonical=html.Element('link',rel='canonical')
    head.append(canonical)
    preview={}
    for key in ['title','description','url','type','site_name','image','image:alt']:
        preview[key]=html.Element('meta',property='og:'+key)
        head.append(preview[key])
    if not page:
        data=html.Element('script',type='application/ld+json',id='org-data')
        data.text=json.dumps({'@context':'https://schema.org','@type':'Organization','name':'Marino Systems','url':origin+'/','email':'contacto@marinosystems.org'})
        head.append(data)
    for lang,url in [('es','/'+page),('en',routes[page])]:
        head.append(html.Element('link',rel='alternate',hreflang=lang,href='https://marinosystems.org'+url))
    def write(path):
        es=doc.get('lang')=='es'
        url=origin+('/'+page if es else routes[page])
        canonical.set('href',url)
        values=[head.find('title').text,meta.get('content'),url,'website','Marino Systems',origin+'/diseno-compartido.webp','Dos personas revisan el diseño de una página.' if es else 'Two people review a website design.']
        for tag,value in zip(preview.values(),values): tag.set('content',value)
        ET.SubElement(ET.SubElement(sitemap,'url'),'loc').text=url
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

assert len(sitemap)==2*len(routes)
ET.indent(sitemap)
ET.ElementTree(sitemap).write(dist/'sitemap.xml',encoding='utf-8',xml_declaration=True)
