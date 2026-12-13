from PIL import Image,ImageDraw
for size in [192,512]:
 im=Image.new('RGB',(512,512),'#0a2137');g=ImageDraw.Draw(im)
 g.polygon([(256,46),(440,148),(440,347),(256,457),(72,347),(72,148)],fill='#37dfca')
 g.polygon([(256,92),(400,173),(400,324),(256,409),(112,324),(112,173)],fill='#0a2137')
 for box in [(220,152,292,348),(158,214,354,286)]:g.rectangle(box,fill='#fff')
 im.resize((size,size),Image.Resampling.LANCZOS).save('site/icon%d.png'%size)
f=open('site/works.svg','w')
def out(s):print(s,file=f)
out('''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 620 330" stroke="#4ec5cf" stroke-width=".85" fill="none" stroke-linejoin="round"><defs><pattern id="g" width="64" height="32" patternUnits="userSpaceOnUse"><path d="M0 0L64 32M0 32L64 0" stroke-opacity=".23"/></pattern><linearGradient id="c"><stop stop-color="#164357"/><stop offset=".32" stop-color="#205368"/><stop offset="1" stop-color="#09253a"/></linearGradient></defs><rect width="620" height="330" fill="url(#g)"/>''')
def box(x,y,w,d,h):
 a=x+w;b=x-d;t=y+w/2;u=y+d/2;e=a-d;v=t+d/2
 out(f'<path fill="#10344a" d="M{x} {y}l{w} {w/2} -{d} {d/2} -{w} -{w/2}z"/><path fill="#091f35" d="M{b} {u}v{h}l{w} {w/2}v-{h}z"/><path fill="#123a4e" d="M{a} {t}v{h}l-{d} {d/2}v-{h}z"/>')
def tank(x,y,r,h):
 out(f'<path fill="url(#c)" d="M{x-r} {y}v{h}a{r} {r*.44} 0 0 0 {2*r} 0v-{h}"/>')
 for i in [h-7,h*.52,7,0]:
  out(f'<path d="M{x-r} {y+i}a{r} {r*.44} 0 0 0 {2*r} 0"/>')
 out(f'<ellipse cx="{x}" cy="{y}" rx="{r}" ry="{r*.44}" fill="#15465c"/>')
def pipe(d):
 for c,w in [('#55cfd1',5),('#0a293e',3)]:out(f'<path stroke="{c}" stroke-width="{w}" d="{d}"/>')
box(345,52,249,240,9)
for x,y in [(389,55),(445,83),(501,111)]:
 tank(x,y,31,88);tank(x,y-11,8,7)
 pipe(f'M{x} {y-12}v-19l-65 -32v115')
for i in range(4):pipe(f'M{552-i*8} {169-i*4}l-163 81.5 -145 -72.5v-44')
for x,y,h in [(307,22,130),(267,61,111),(226,46,146)]:
 tank(x,y,19,h);tank(x,y-8,5,6)
 for t in range(5):out(f'<path d="M{x-22} {y+14+t*22}a22 10 0 0 0 44 0v-6a22 10 0 0 1 -44 0z"/>')
for i in range(3):pipe(f'M{207+i*7} 147v-30l82 41v53')
box(342,127,63,62,47)
for i in range(6):box(342+i*10,120+i*5,6,60,7)
for i in range(3):tank(200+i*42,167+i*21,22,38)
for x,y in [(267,58),(502,100),(345,122)]:
 out(f'<circle cx="{x}" cy="{y}" r="4" fill="#55ffda"/><path d="M{x} {y}l45 -28h55" stroke-dasharray="4 3"/><circle cx="{x+100}" cy="{y-28}" r="2"/>')
out('</svg>')
