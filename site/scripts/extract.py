#!/usr/bin/env python3
"""Pull every view's content, verbatim, out of the repo's committed index.html
(git HEAD) into src/content/content.json. Words are never edited here: only
asset paths are re-pointed so they resolve from /v2/, and hash links are
rewritten to the new #/view/section form."""
import json, re, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = Path(__file__).resolve().parents[1] / 'src' / 'content' / 'content.json'
src = subprocess.run(['git', '-C', str(ROOT), 'show', 'HEAD:index.html'],
                     capture_output=True, text=True, check=True).stdout
src = re.sub(r'<script.*?</script>', '', src, flags=re.S)

ASSET = re.compile(r'(\s(?:src|poster|href))="((?:img|media)/[^"]+|[\w-]+\.(?:png|jpg|mp4))"')

def fix(html: str) -> str:
    html = ASSET.sub(lambda m: f'{m.group(1)}="../{m.group(2)}"', html)
    # <a href="#view" data-sub="sec"> -> <a href="#/view/sec">
    def link(m):
        attrs = m.group(1)
        h = re.search(r'href="#([\w-]*)"', attrs)
        if not h:
            return m.group(0)
        sub = re.search(r'\sdata-sub="([\w-]+)"', attrs)
        view = h.group(1)
        new = '#/' + ('' if view in ('', 'home') else view)
        if sub:
            new = new.rstrip('/') + '/' + sub.group(1) if view not in ('', 'home') else '#/home/' + sub.group(1)
        attrs = re.sub(r'href="#[\w-]*"', f'href="{new}"', attrs)
        attrs = re.sub(r'\sdata-sub="[\w-]+"', '', attrs)
        return f'<a{attrs}>'
    return re.sub(r'<a(\s[^>]*)>', link, html)

def view(v):
    m = re.search(r'<article class="view" id="v-%s"[^>]*>(.*?)</article>' % v, src, re.S)
    return m.group(1)

def grab(pat, s, flags=re.S):
    m = re.search(pat, s, flags)
    return m.group(1).strip() if m else None

def text(s):
    return re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', '', s)).strip()

out = {'views': {}}

# ---- header nav (labels only; the app builds the links)
hdr = grab(r'<header class="top">(.*?)</header>', src)
out['brand'] = text(grab(r'<a class="brand"[^>]*>(.*?)</a>', hdr))
steps = re.findall(r'<li><a href="#(\w+)">(.*?)</a></li>', grab(r'<div class="dd">(.*?)</div>', hdr))
out['stepsMenu'] = [{'id': i, 'label': l} for i, l in steps]
out['assessmentMenuLabel'] = text(grab(r'<div class="dd"><button[^>]*>(.*?)</button>', hdr))
out['topLinks'] = [{'id': i, 'label': l} for i, l in re.findall(r'^<a href="#(\w+)">(.*?)</a>$', hdr, re.M)]

# ---- footer
out['footer'] = fix(grab(r'<footer><div class="container">(.*?)</div></footer>', src))

# ---- step pages and appendices
for v in ['scoping', 'context', 'pathways', 'assessment', 'recommendations', 'methods', 'references']:
    a = view(v)
    d = {'id': v}
    d['crumb'] = text(grab(r'<nav class="crumb"[^>]*>.*?›(.*?)</nav>', a))
    d['crumbHome'] = text(grab(r'<nav class="crumb"[^>]*><a[^>]*>(.*?)</a>', a))
    d['title'] = text(grab(r'<h1>(.*?)</h1>', a))
    d['sub'] = fix(grab(r'</h1>\s*<p class="sub">(.*?)</p>', a))
    d['readtime'] = grab(r'<p class="readtime">(.*?)</p>', a)
    d['banner'] = None
    bm = re.search(r'<figure class="page-banner"[^>]*>(.*?)</figure>', a, re.S)
    if bm:
        d['banner'] = {'img': fix(grab(r'(<img[^>]*>)', bm.group(1))),
                       'caption': fix(grab(r'<figcaption>(.*?)</figcaption>', bm.group(1)))}
    # body: after banner (or sub/readtime) up to the pager
    start = bm.end() if bm else max(a.find('</p>', a.find('<p class="sub">')) + 4,
                                    (a.find('<p class="readtime">') + a[a.find('<p class="readtime">'):].find('</p>') + 4) if '<p class="readtime">' in a else 0)
    end = a.find('<nav class="pager"')
    d['body'] = fix(a[start:end].strip())
    pg = grab(r'(<nav class="pager".*?</nav>)', a)
    d['pager'] = [{'href': fix(f'<a href="{h}">').split('"')[1], 'small': s, 'label': l}
                  for h, s, l in re.findall(r'<a href="([^"]+)" class="\w+"><span>(.*?)</span>(.*?)</a>', pg)]
    toc = grab(r'<aside class="toc">(.*?)</aside>', a)
    d['tocLabel'] = text(grab(r'<p>(.*?)</p>', toc)) if toc else None
    d['toc'] = [{'id': s, 'label': l} for s, l in re.findall(r'data-sub="([\w-]+)">(.*?)</a>', toc)] if toc else []
    out['views'][v] = d

# ---- home
h = view('home')
home = {}
home['h1'] = text(grab(r'<h1>(.*?)</h1>', h))
home['lede'] = grab(r'<p class="lede">(.*?)</p>', h)
acts = re.findall(r'<a class="btn [\w-]+" href="#(\w+)"(?: data-sub="(\w+)")?>(.*?)</a>', h)
home['actions'] = [{'view': v, 'sub': s, 'label': l} for v, s, l in acts]
home['kicker'] = [text(x) for x in re.findall(r'<(?:span|time)[^>]*>(.*?)</(?:span|time)>', grab(r'<p class="kicker">(.*?)</p>', h))]
hf = grab(r'<figure class="hero-fig photo">(.*?)</figure>', h)
home['heroImg'] = fix(grab(r'(<img[^>]*>)', hf))
home['heroCaption'] = fix(grab(r'<figcaption>(.*?)</figcaption>', hf))
grp = grab(r'<p class="group">(.*?)</p>', h)
home['groupCells'] = [text(x) for x in re.findall(r'<span>([^<]*)</span>', grp.split('<b>')[0])]
home['groupLabel'] = text(grab(r'<b>(.*?)</b>', grp))
home['groupNames'] = grp.split('</b>', 1)[1].strip()
home['figsNote'] = text(grab(r'<p class="figs-note">(.*?)</p>', h))
home['figures'] = [{'view': v, 'sub': s, 'priority': p, 'value': b, 'label': t}
                   for v, s, p, b, t in re.findall(r'<a href="#(\w+)" data-sub="([\w-]+)" data-priority="(\w+)"><b>(.*?)</b><span>(.*?)</span></a>', h)]
home['readHeading'] = text(grab(r'<h2 id="read">(.*?)</h2>', h))
home['readSub'] = text(grab(r'<h2 id="read">.*?<p class="sub">(.*?)</p>', h))
home['readIndex'] = [{'view': v, 'num': n, 'title': t, 'desc': d}
                     for v, n, t, d in re.findall(r'<a class="row" href="#(\w+)"><span class="num">(\w+)</span><b>(.*?)</b><span>(.*?)</span></a>', h)]
home['pitchHeading'] = text(grab(r'<h2 id="pitch">(.*?)</h2>', h))
vc = re.search(r'<div class="video-card" data-caption="([^"]*)">(.*?)</div>', h, re.S)
home['pitchCaption'] = vc.group(1)
home['pitchVideo'] = fix(vc.group(2))
home['summaryHeading'] = text(grab(r'<h2 id="summary">(.*?)</h2>', h))
home['sceneSvg'] = grab(r'(<svg class="scene diagram".*?</svg>)', h)
home['summary'] = fix(grab(r'<div class="summary-col">(.*?)</div>\s*<figure class="video-fig">', h))
vf = grab(r'<figure class="video-fig">(.*?)</figure>', h)
home['summaryVideo'] = fix(grab(r'(<video.*?</video>)', vf))
home['summaryVideoCaption'] = fix(grab(r'<figcaption>(.*?)</figcaption>', vf))
home['recommend'] = grab(r'<p class="recommend">(.*?)</p>', h)
home['modHeading'] = text(grab(r'<h2 id="modtopics">(.*?)</h2>', h))
home['modSub'] = text(grab(r'<h2 id="modtopics">.*?<p>(.*?)</p>', h))
home['modules'] = [{'href': fix(f'<a href="#{v}"' + (f' data-sub="{s}"' if s else '') + '>').split('"')[1], 'lecture': b, 'desc': t}
                   for v, s, b, t in re.findall(r'<li><a href="#(\w+)"(?: data-sub="([\w-]+)")?><b>(.*?)</b><span>(.*?)</span></a></li>', grab(r'<ul class="modlist">(.*?)</ul>', h))]
out['home'] = home

OUT.write_text(json.dumps(out, ensure_ascii=False, indent=1))
# sanity: report counts
print('views', list(out['views']), 'figures', len(home['figures']), 'index', len(home['readIndex']), 'modules', len(home['modules']))
for k, d in out['views'].items():
    print(k, len(d['body']), 'toc', len(d['toc']), 'pager', [p['label'] for p in d['pager']], 'banner', bool(d['banner']))
