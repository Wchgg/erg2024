import re,json,hashlib,collections
from pathlib import Path
def data(n):return json.loads(Path('site/'+n+'.json').read_text())
y,b,p,c=data('yellow'),data('blue'),data('pages'),data('chem')
assert hashlib.sha256(Path('site/erg.pdf').read_bytes()).hexdigest()=='180eb92e649d1ada7d2f39855da70d5742ff211d6863a8804ed2abb835c96e30'
assert len(p)==392
def keys(rows):return collections.Counter((u,g,re.sub(r'\s','',name).lower().translate(str.maketrans('“”‑','""-')),flag) for u,g,name,flag,n in rows)
assert keys(y)==keys(b)
assert len(y)==2771 and sum(r[3] for r in y)==522 and len(set(r[0] for r in y if r[0].isdigit()))==1983
z={}
for i in range(1,5):z.update(data('zh'+str(i)))
assert len(z)==124
for g in sorted(set(range(111,175))-{121,167}):
 n=g*2-68
 assert 'POTENTIAL HAZARDS' in p[n-1] and 'EMERGENCY RESPONSE' in p[n]
 for i in (n,n+1):
  en=re.sub(r'Page\s+\d+|ERG\s*2024','',p[i-1])
  num=lambda t:collections.Counter(re.findall(r'\d+(?:\.\d+)?',t))
  assert num(en)==num(re.sub(r'书页\s*\d+\s*页?|ERG\s*2024','',z[str(i)])),i
a,d,e=data('green')
assert [len(a),len(d),len(e)]==[369,108,22]
assert set(u for u,g,k,f,n in y if f)==set(u for r in a for u in r[1].split())
for i in range(292,336):
 s=' '.join(p[i-1].split())
 dist=re.findall(r'[\d.+]+ k?m \([\d.+]+ (?:ft|mi)\)|Refer to Table 3',s)
 actual=[v for r in a if r[0]==i for v in r[4:] if v]
 assert actual==dist,(i,len(actual),len(dist))
assert len(d)==sum(len(re.findall(r'^\s*\d{4} +\d{3}',s,re.M)) for s in p[336:341])
for i in range(343,346):
 s=' '.join(p[i-1].split())
 assert [v for r in e if r[0]==i for v in r[3:]]==re.findall(r'[\d.+]+ \([\d.+]+\)',s)
for u,g in [('1017','124'),('1052','125'),('2203','116'),('2199','119'),('2451','122')]:assert any(x[:2]==[u,g] for x in y)
print('Index, PDF, green and guide checks complete',len({u for x in c for u in x['ids']}),len({u for x in c if x['f'] for u in x['ids']}))
# Independent coordinate extraction checks with MuPDF for Tables 2 and 3
import fitz
doc=fitz.open('site/erg.pdf')
for n in range(337,342):
 w=doc[n-1].get_text('words')
 keys=sorted((y,s) for x,y,_,_,s,*_ in w if 95<y<460 and x<50 and re.fullmatch(r'\d{4}',s))
 ref=[(u,' '.join(s for x,y,_,_,s,*_ in w if x>=(294 if n%2==0 else 308) and x<366 and abs(y-h)<2)) for h,u in keys]
 assert ref==[(r[1],r[4]) for r in d if r[0]==n],(n,ref)
for n in range(343,346):
 w=doc[n-1].get_text('words')
 pairs=sorted((round(x),-y,s) for x,y,_,_,s,*_ in w if y<445 and re.fullmatch(r'\([\d.+]+\)',s))
 assert [v[2] for v in pairs]==[v.split()[1] for r in e if r[0]==n for v in r[3:]],n
print('Gas column and Table 3 imperial values independently checked.')
assert {u for u,g,name,flag,n in y if u.isdigit()}=={u for x in c for u in x['ids']}
assert all(x['source'].startswith('https://') and x['zh'] for x in c)
for name,pages in [('front',range(1,24)),('intro',[*range(24,31),90,*range(150,154),*range(282,292),336,342]),('glossary',range(371,393)),('appendix',range(346,362)),('supplement',[89,174,175,266,267,*range(362,371)])]:
 entries=data(name)
 assert set(map(int,entries))==set(pages),name
 assert all(v.strip() for v in entries.values())
print('Chinese lookup coverage and auxiliary text page keys passed.')
