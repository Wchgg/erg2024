import fitz,re,json,collections,subprocess
from pathlib import Path
d=fitz.open('site/erg.pdf')
def save(name,data):
 Path('site/'+name+'.json').write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')))
def indexes(blue):
 rows=[]
 for n in (range(91,150) if blue else range(31,90)):
  p=d[n-1]
  green=p.get_pixmap()
  for c in [0,1]:
   words=[(x,y,s) for x,y,_,_,s,*_ in p.get_text('words') if 37<y<520 and (x>195)==c]
   keys=sorted((y,x,s) for x,y,s in words if re.fullmatch('1[1-7]\\dP?',s) and abs(x-174*c-(147 if blue else 50))<7)
   for (y,x,g),(end,*_) in zip(keys,keys[1:]+[(523,)]):
    line=sorted([(round(b-y),a,s) for a,b,s in words if y-2<b<end-2 and a!=x])
    u=''.join(s for _,a,s in line if (a>x if blue else a<x))
    name=' '.join(s for _,a,s in line if (a<x if blue else a>x))
    rows.append([u,g,name,green.pixel(int(x-2),int(y+5))[2]<110 and green.pixel(int(x-2),int(y+5))[0]<190,n])
 print(blue,len(rows),len(set(r[0] for r in rows if r[0].isdigit())),sum(r[3] for r in rows),[r for r in rows if len(r[0])!=4][:8])
 return rows
a=indexes(False);b=indexes(True)
def key(r):return r[0],r[1],re.sub(r'\s','',r[2]).lower().translate(str.maketrans('“”‑','""-')),r[3]
for l,m in [(a,b),(b,a)]:
 diff=[r for r in l if key(r) not in set(map(key,m))] if False else list((collections.Counter(map(key,l))-collections.Counter(map(key,m))).elements())
 print(len(diff),diff[:15])
save('yellow',a);save('blue',b)
pages=subprocess.check_output(['pdftotext','-layout','site/erg.pdf','-']).decode().split('\f')[:392]
save('pages',pages)
t1=[];t2=[];t3=[]
for n in range(292,336):
 p=d[n-1]
 cuts=sorted(set(round(r['rect'].x0,1) for r in p.get_drawings() if r['rect'].width<1 and 490<r['rect'].y0<500))
 words=[((x+xx)/2,(y+yy)/2,s) for x,y,xx,yy,s,*_ in p.get_text('words')]
 for lo,hi in zip([0]+cuts,cuts+[370]):
  cells=[[] for _ in range(9)]
  for x,y,s in words:
   if lo<=x<hi and y<525:
    k=sum(y<v for v in [495,473,380,325,266,207,148,81])
    cells[k].append(s)
  c=[' '.join(l) for l in cells]
  if not re.search(r'\d{4}',c[0]):continue
  t1.append([n,*c])
  if not re.fullmatch(r'(\d{4} ?)+',c[0]) or not all(re.fullmatch(r'[\d.+]+ k?m \([\d.+]+ (ft|mi)\)',s) for s in c[3:6]+([] if c[7]=='Refer to Table 3' else c[6:])):print('bad',n,c)
for n in range(337,342):
 for line in pages[n-1].split('Chemical Symbols')[0].splitlines():
  l=' '.join(line.split())
  if re.match(r'^\d{4}',l):
   m=re.fullmatch(r'(\d{4}) (\d{3}P?) (.*?) ((?:(?:Br2|Cl2|HBr|HCl|HCN|HF|HI|H2S|NH3|NO2|PH3|SO2) ?)+)',l)
   assert m,l
   t2.append([n,*m.groups()])
  elif l and l!='TABLE 2' and t2 and t2[-1][0]==n:t2[-1][3]+=' '+l
for n in range(343,346):
 s=' '.join(pages[n-1].split()).replace('TRANSPORT','').replace('CONTAINER','')
 s=' '.join(s.split())
 for block in re.split('(?=UN\\d{4} [^:]+: Large Spills Rail tank car)',s):
  if 'Rail tank car' not in block:continue
  title,body=block.split('Large Spills ',1)
  if title.startswith('UN1040'):title='UN1040 Ethylene oxide / '+title
  if title.startswith('UN2186'):title='UN1050 Hydrogen chloride, anhydrous / '+title
  for m in re.finditer(r'([A-Za-z ]+?) ((?:[\d.+]+ \([\d.+]+\) *){7})',body):
   t3.append([n,title.strip(),m[1].strip(),*re.findall(r'[\d.+]+ \([\d.+]+\)',m[2])])
print(len(t1),sum(len(r[1].split()) for r in t1),len(t2),len(t3),set(r[1] for r in t3))
print(set(r[0] for r in a if r[3])-set(u for r in t1 for u in r[1].split()))
save('green',[t1,t2,t3])
