'use strict'
const $=id=>document.getElementById(id), main=$('main'),q=$('q')
const paths={
 star:'M12 2l3 6.6 7 .9-5.2 5 1.4 7L12 18l-6.2 3.5 1.4-7L2 9.5l7-.9z',
 clock:'M3 11a9 9 0 1 1 2 7M3 5v6h6m3-4v5l3 2',
 book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
 warn:'M12 3L1 21h22L12 3zm0 6v5m0 3v.3',
 moon:'M20 15A9 9 0 0 1 9 3a9.4 9.4 0 1 0 11 12z',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
 arrow:'M9 5l7 7-7 7',hash:'M10 3L6 21M18 3l-4 18M4 9h17M3 15h17',
 name:'M2 17L7 4l5 13M4 13h6M15 6h7l-7 12h7',
 radar:'M21 12a9 9 0 1 1-9-9m5 9a5 5 0 1 1-5-5m0 5 9-9m-5 0h5v5',
 fab:'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3'
}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="'+paths[k]+'"/></svg>'
document.querySelectorAll('[data-icon]').forEach(i=>i.innerHTML=icon(i.dataset.icon))
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const formula=s=>esc(s).replace(/\d/g,x=>'₀₁₂₃₄₅₆₇₈₉'[x])
const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[\s“”"‑‐-]/g,'')
function get(k,fallback=[]){try{return JSON.parse(localStorage.getItem('erg24-'+k))??fallback}catch{return fallback}}
function put(k,v){try{localStorage.setItem('erg24-'+k,JSON.stringify(v))}catch{alert('本机无法保存偏好或历史记录')}}
function theme(d){document.body.classList.toggle('dark',d);$('theme').innerHTML=icon(d?'sun':'moon')}
theme(get('dark',matchMedia('(prefers-color-scheme:dark)').matches))
$('theme').onclick=()=>{const d=!document.body.classList.contains('dark');theme(d);put('dark',d)}
if(innerWidth<640)q.placeholder='UN 编号、名称、化学式或指南'
const sections=[
 ['yellow','hash','UN / NA 编号','黄页 · 编号索引','#f9be2f','#956000'],
 ['blue','name','化学品名称','蓝页 · 名称索引','#419afa','#1768ce'],
 ['guides','book','应变指南','橙页 · 62 个指南','#ff893d','#c54e08'],
 ['green','radar','隔离与防护','绿页 · 距离表','#2bc38b','#008456']]
const title=(a,b='')=>'<div class="title"><h2>'+a+'</h2><span>'+b+'</span></div>'
const pdf=n=>'<a href="#pdf/'+n+'">PDF 第 '+n+' 页 ↗</a>'
const warning=s=>'<div class="warn"><i>'+icon('warn')+'</i><div>'+s+'</div></div>'
const back='<a class="back" href="#">‹ 查询首页</a>　<button class="back" id="prev">返回上页</button>'
let y,b,c,green,pages,zh,all,byName,lookup,serial=0,reader
const json=async name=>{const res=await fetch('./'+name+'.json');if(!res.ok)throw Error(name);return res.json()}
const ready=Promise.all(['yellow','blue','chem'].map(json)).then(data=>{
 ;[y,b,c]=data
 lookup=new Map()
 c.forEach(x=>x.ids.forEach(id=>lookup.set(id,[...(lookup.get(id)||[]),x])))
 all=y.map(([u,g,name,flag,n],i)=>{
 const labels=lookup.get(u)||[]
 return {u,g,name,flag,n,i,labels,key:norm(name),extra:[norm(zhName(u,i)),norm(condition(name)),norm(zhName(u,i)+condition(name)),...labels.flatMap(x=>[x.zh,x.f,...x.alias].filter(Boolean).map(norm))]}
 })
 byName=new Map(all.map(r=>[r.u+r.g+r.key,r]))
 b=b.map(([u,g,name,,p])=>{const r=byName.get(u+g+norm(name));r.blue=p;return r})
})
function home(){
 return '<div class="grid">'+sections.map(([route,k,a,l,col,tone])=>`<a class="tile" href="#${route}" style="--bar:${col};--tone:${tone}"><i>${icon(k)}</i><div><b>${a}</b><span>${l}</span></div><i>${icon('arrow')}</i></a>`).join('')+'</div>'+
 title(icon('fab')+' FAB 常用化学品','20 种 · 按组分查询')+'<div class="chem">'+c.slice(0,20).map((x,i)=>`<a class="fab" href="#q/${encodeURIComponent(i===16?'IPA':x.f)}"><b>${i===16?'IPA':formula(x.f)}</b><span>${esc(x.zh)}</span><i>${icon('arrow')}</i></a>`).join('')+'</div>'
}
const gn=r=>parseInt(r.g),gp=g=>154+2*(g-111)
function tags(r){return '<em>'+(r.u==='——'?'无编号':'UN/NA '+r.u)+'</em><em class="orange">指南 '+r.g+'</em>'+(r.flag?'<em>绿页</em>':'')+(r.g.endsWith('P')?'<em class="orange">P 聚合危险</em>':'')}
function row(r){
 return `<article class="row">${tags(r)}<a href="#item/${r.i}"><strong>${esc(zhName(r.u,r.i))}　${[...new Set(r.labels.map(x=>formula(x.f||'')))].join(' / ')} ›</strong><b>${esc(condition(r.name))}</b><div class="muted">${esc(r.name)}</div></a><div class="actions"><a class="textlink" href="#guide/${gn(r)}">应变指南 ${r.g}</a>${r.flag?'<a class="textlink" href="#dist/'+r.i+'">绿页数据</a>':''}<span class="muted">黄页 ${pdf(r.n)} · 蓝页 ${pdf(r.blue)}</span></div></article>`
}
function batch(rows,render=row){
 return rows.slice(0,40).map(render).join('')+(rows.length>40?'<button class="more pill" id="more">显示更多</button>':'')
}
function list(rows,render=row){
 let count=40
 queueMicrotask(()=>{if($('more'))$('more').onclick=()=>{const m=$('more');m.insertAdjacentHTML('beforebegin',rows.slice(count,count+40).map(render).join(''));count+=40;if(count>=rows.length)m.remove()}})
 return batch(rows,render)
}
function near(a,b){
 if(a.length<(/[一-龥]/.test(a)?3:4)||Math.abs(a.length-b.length)>1)return false
 let i=0,j=0,d=0
 while(i<a.length&&j<b.length){
 if(a[i]===b[j]){i++;j++;continue}
 if(++d>1)return false
 if(a.length===b.length&&a[i]===b[j+1]&&a[i+1]===b[j]){i+=2;j+=2;continue}
 if(a.length>=b.length)i++
 if(a.length<=b.length)j++
 }
 return d+a.length-i+b.length-j<=1
}
const guideNums=Array.from({length:64},(_,i)=>111+i).filter(x=>![121,167].includes(x))
function results(raw){
 const s=norm(raw).replace(/^(un\/na|un|na|guide|指南)(?=\d)/,'')
 if(!s)return home()
 const g=s.length===3&&guideNums.includes(Number(s))?Number(s):0
 const exactFormula=c.some(x=>x.f&&norm(x.f)===s)
 const guideSearch=/^(guide|指南)\s*\d/i.test(raw)
 let matches=[],fuzzy=false
 for(const r of all){
 if((guideSearch||g)&&!r.g.startsWith(s))continue
 if(exactFormula&&!r.extra.includes(s))continue
 let score=r.u===s||r.key===s?0:r.extra.includes(s)?1:r.u.startsWith(s)||r.key.startsWith(s)?2:r.g.toLowerCase().startsWith(s)||r.key.includes(s)||r.extra.some(k=>k.includes(s))?3:9
 if(score<9)matches.push([score,r])
 }
 if(!matches.length&&!/^\d+$/.test(s)){fuzzy=true;matches=all.filter(r=>[r.key,...r.extra].some(k=>near(s,k))).map(r=>[0,r])}
 const seen=new Set()
 const rows=matches.map(([score,r])=>{
  const duplicate=seen.has(r.u)
  seen.add(r.u)
  return [score+(duplicate&&exactFormula?0.5:0),r]
 }).sort((a,b)=>a[0]-b[0]).map(x=>x[1])
 return title(fuzzy&&rows.length?'近似结果 · 请核对拼写':'查询结果',rows.length+' 条')+
 (g?'<a class="guide" href="#guide/'+g+'">查看应变指南 '+g+' →</a>':'')+
 '<div class="actions"><a class="pill" href="#text/'+encodeURIComponent(raw)+'">中英全文检索 ↗</a><span class="muted">中文与化学式仅指相关组分，请核对英文运输名称、浓度及物态。</span></div>'+
 (rows.length?list(rows):'<p>索引未命中。请尝试四位编号、英文名称或全文检索。</p>')
}
function item(r){
 put('recent',[r.i,...get('recent').filter(i=>i!==r.i)].slice(0,50))
 const saved=get('saved').includes(r.i)
 return '<div class="panel row">'+tags(r)+'<h2>'+esc(zhName(r.u,r.i))+'</h2><b>'+esc(condition(r.name))+'</b><p>英文运输名称　'+esc(r.name)+'</p>'+
 (r.labels.map(x=>'<p>'+esc(x.zh)+'　'+(x.f?formula(x.f):'未列核实化学式')+'</p><div class="actions">'+[...new Set([x.source,x.transportSource,...(x.formulaSources||[])].filter(Boolean))].map((url,i)=>'<a target="_blank" rel="noopener" href="'+esc(url)+'">'+(i===0?'名称资料':url===x.transportSource?'运输资料':'组分资料')+' ↗</a>').join('')+'</div>').join('')||'名称为辅助译名，化学式未核实。<a target="_blank" rel="noopener" href="https://digitallibrary.un.org/record/3830095/files/ST-SG-AC10-1r21c_Vol1_WEB.pdf#page=63">术语参考 ↗</a>')+
 '<p class="muted">扩展名称和化学式仅用于组分检索，混合物、浓度与物态以英文运输名称为准。<br>黄页 '+pdf(r.n)+'　蓝页 '+pdf(r.blue)+'</p><div class="actions"><a class="pill active" href="#guide/'+gn(r)+'">应变指南 '+r.g+'</a>'+(r.flag?'<a class="pill" href="#dist/'+r.i+'">绿页数据</a>':'')+'<button class="pill" id="save">'+icon('star')+(saved?'取消收藏':'收藏')+'</button></div></div>'+
 (r.flag?warning('无火灾时先查表 1 并参阅橙页。有火灾时按橙页疏散，同时按表 1 防护残余释放的下风区域。 '+pdf(30)):'此条目没有绿色标记，表 1 不适用。')+
 title('同一编号下的其他名称')+(r.u==='——'?'无编号':all.filter(x=>x.u===r.u&&x.i!==r.i).map(row).join('')||'无')
}
function guideTitle(g){return pages[gp(g)-1].split('POTENTIAL HAZARDS')[0].replace('Guides (orange section)','').replace('GUIDE','').replace(g,'').replace(/\s+/g,' ').trim()}
function guide(g,cn){
 const n=gp(g)
 return title('指南 '+g,'橙页 · PDF '+n+'–'+(n+1))+'<div class="tabs"><a class="'+(cn?'active':'')+'" href="#guide/'+g+'/cn">中文译文</a><a class="'+(!cn?'active':'')+'" href="#guide/'+g+'/en">英文原文</a><a href="#read/152">一般急救</a></div>'+
 (cn?warning('非官方译文，未经独立专业审校。请对照原文，紧急电话以当地规定为准。'):'')+
 [n,n+1].map(p=>'<section class="panel">'+pdf(p)+'<div class="body">'+(cn?zh[p]:pages[p-1]).trim().split('\n').map(l=>l.trim().replace(/\s+/g,' ')).filter(Boolean).map(l=>/^[A-Z /-]{4,}$/.test(l)||cn&&l.length<18&&!l.startsWith('•')?'<b>'+esc(l)+'</b>':esc(l)).join('\n')+'</div></section>').join('')
}
const tbl=(head,rows)=>'<div class="scroll"><table><tr>'+head.map(v=>'<th>'+v+'</th>').join('')+'</tr>'+rows.map(row=>'<tr>'+row.map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</table></div>'
function greenPage(id,t,page){
 const data=green.map((rows,i)=>rows.filter(x=>page?x[0]===page:!id||(i===2?x[1].includes('UN'+id):x[1].split(' ').includes(id))))
 const heads=['初始隔离与防护距离','遇水产生有毒气体','六种气体大量泄漏']
 const notes=['仅限绿色标记。小量 ≤208 L（55 美制加仑），大量 >208 L（55 美制加仑）。日出至日落为白天，日落至日出为夜间。核对运输名称、危害区和遇水条件。运输名称不明且同一编号有多项时，按原书选距离最大的一项。','仅限所列物质泄漏入水时。表 1 已考虑产气影响，应查泄漏物自身的距离，切勿改查生成气体的距离。','仅适用于所列气体的大量泄漏（超过 208 L 或 55 美制加仑）。低、中、高风速分别为 <10、10–20、>20 km/h（<6、6–12、>12 mph）。按容器及昼夜选择。']
 return title(id?'UN/NA '+id+' · 绿页':'绿页数据')+warning('先核对适用条件。隔离指所有方向，防护指下风向。“+”表示在某些大气条件下距离可能更大。若仅有“泄漏入水”记录而未泄漏入水，表 1、2 均不适用，请查橙页。详见 '+pdf(30)+'。')+
 (id||page?'':'<div class="tabs">'+heads.map((h,i)=>'<a class="'+(t===i?'active':'')+'" href="#green/'+i+'">表 '+(i+1)+' · '+data[i].length+'</a>').join('')+'</div>')+
 data.map((rows,i)=>!rows.length||(!id&&i!==t)?'':title('表 '+(i+1)+'　'+heads[i],'<a class="textlink" href="#read/'+[290,336,342][i]+'">中文说明</a>　'+pdf([290,336,342][i]))+'<p>'+esc(notes[i])+'</p>'+list(rows,r=>{
 const [n,u,g,name,...d]=r
 let s='<section class="panel">'+pdf(n)+greenLabel(i,u,g,name)
 if(i===0)s+=tbl(['泄漏','初始隔离','白天下风向','夜间下风向'],[['小量',...d.slice(0,3)],...(d[4]==='Refer to Table 3'?[]:[['大量',...d.slice(3)]])])+(d[4]==='Refer to Table 3'?(id?'<b>大量泄漏见下方表 3</b>':'<a href="#green/2">大量泄漏须查表 3 →</a>'):'')
 if(i===1)s+='指南 '+g+'　产生气体　'+d[0].split(' ').map(x=>esc(gases[x]||'')+' '+formula(x)).join('、')
 if(i===2)s+='<b>初始隔离　'+esc(name.replace(' (',' m (').replace(')',' ft)'))+'</b>'+tbl(['风速','白天 km (mi)','夜间 km (mi)'],['低','中','高'].map((v,j)=>[v,d[j],d[j+3]]))
 return s+'</section>'
 })).join('')
}
function full(s){
 const needle=s.trim().replace(/\s+/g,' ').toLowerCase()
 const rows=needle?pages.flatMap((p,i)=>[[i+1,(book[i+1]||'').replace(/\s+/g,' '),'read'],[i+1,p.replace(/\s+/g,' '),'pdf']]).filter(([,p])=>p.toLowerCase().includes(needle)):[]
 return title('中英全文检索',rows.length+' 项命中')+'<p>在上方输入中文、英文、编号或短语，查询中文资料和原版 392 页的可提取文字。图像内文字请查看 PDF。</p>'+list(rows,([n,p,mode])=>{
 let i=p.toLowerCase().indexOf(needle)
 return '<a href="#'+mode+'/'+n+'" class="row">'+(mode==='pdf'?'原文':'中文')+' · PDF '+n+' · …'+esc(p.slice(Math.max(0,i-46),i))+'<mark>'+esc(p.slice(i,i+needle.length))+'</mark>'+esc(p.slice(i+needle.length,i+needle.length+96))+'…</a>'
 })
}
function info(){
 return title('数据与离线使用')+'<section class="panel"><h3>ERG 2024 英文原版</h3><p>392 页 · 2,771 个索引项 · 1,983 个数字编号 · 522 项标绿。指南 121 和 167 为原书留空。中文阅读按原页编排，索引按编号关联中文检索词，个别图表请对照原图。特殊事件附录第 362–370 页部分节译或未译，第 376 页有删节。原书印刷页码与 PDF 文件页序有差异，本站链接使用 PDF 页序。</p><p>中文检索为扩展资料，来源见各条目，包括 ILO 国际化学品安全卡及联合国《关于危险货物运输的建议书》2019 年第 21 修订版等，仅用于辅助识别。检索覆盖 '+lookup.size+' 个编号，不确定的化学式不显示。译文未经独立专业审校。</p><a href="erg.pdf" download>下载英文原版 PDF</a>　<a href="https://wwwapps.tc.gc.ca/saf-sec-sur/3/erg-gmu-web/">加拿大官方查询 ↗</a><h3>离线与安装</h3><p>首次联网打开后等待页脚显示“离线就绪”。缓存包含检索资料及 PDF，浏览器清除存储后需重新联网。iPhone 用 Safari 分享菜单中的“添加到主屏幕”，Android 用 Chrome 菜单中的“安装应用”或“添加到主屏幕”。收藏和最近查询只保存在本机浏览器。</p></section>'
}
async function draw(n,seq){
 try{
 if(!reader){
 const lib=await import('./pdf.min.mjs')
 lib.GlobalWorkerOptions.workerSrc='./pdf.worker.min.mjs'
 reader=lib.getDocument({url:'./erg.pdf',disableRange:true,isEvalSupported:false}).promise
 }
 const p=await (await reader).getPage(n)
 if(seq!==serial)return
 const canvas=$('canvas'),view=p.getViewport({scale:3,rotation:n>=292&&n<=335||n>=343&&n<=345?90:0})
 canvas.width=view.width;canvas.height=view.height
 await p.render({canvasContext:canvas.getContext('2d'),viewport:view}).promise
 if(seq===serial)$('loading').hidden=true
 }catch{reader=null;if(seq===serial)$('loading').innerHTML='无法渲染，请使用上方原文件链接。'}
}
function readerView(n){
 return title('原版阅读','PDF 页序 · 共 392 页')+'<div class="tabs">'+[[1,'封面'],[5,'目录'],[2,'白页'],[30,'黄页'],[90,'蓝页'],[150,'橙页'],[282,'绿页'],[346,'附录']].map(([p,l])=>'<a href="#pdf/'+p+'">'+l+'</a>').join('')+'</div><div class="actions">'+(n>1?'<a class="pill" href="#pdf/'+(n-1)+'">上一页</a>':'')+'<input id="page" type="number" min="1" max="392" aria-label="PDF 页码" value="'+n+'"><button id="go" class="pill">跳转</button>'+(n<392?'<a class="pill" href="#pdf/'+(n+1)+'">下一页</a>':'')+'<a class="textlink" target="_blank" href="./erg.pdf#page='+n+'">原文件 ↗</a></div><div class="pdf"><span id="loading">载入中…</span><canvas id="canvas"></canvas></div>'
}
let internal=false
async function route(input=false){
 const seq=++serial
 try{
 await ready
 const [k='',v='',opt]=location.hash.slice(1).split('/')
 const s=decodeURIComponent(v),n=Number(s)
 if(!input){q.blur();q.value=k==='text'||k==='q'?s:'';window.scrollTo(0,0)}
 $('hero').classList.toggle('compact',!!k)
 q.placeholder=k==='text'?'搜索中文译文与英文原版':innerWidth<640?'UN 编号、名称、化学式或指南':'输入 UN 编号、化学品名称、化学式或指南编号'
 if(['guide','guides','text'].includes(k))pages??=await json('pages')
 if(['dist','green','read','text'].includes(k))green??=await json('green')
 if(['guide','guides','read','text'].includes(k))zh??=Object.assign({},...await Promise.all([1,2,3,4].map(i=>json('zh'+i))))
 if((k==='read'||k==='pdf')&&(!Number.isInteger(n)||n<1||n>392)){location.replace('#read/1');return}
 if(k==='read'||k==='text')await loadBook()
 if(seq!==serial)return
 let html
 switch(k){
 case 'q':html=results(s);break
 case 'text':html=full(s);break
 case 'info':html=info();break
 case 'item':html=item(all[n]);break
 case 'yellow':case 'blue':html=title(k==='blue'?'蓝页 · 名称索引':'黄页 · 编号索引','2,771 条')+list(k==='blue'?b:all);break
 case 'saved':case 'recent':{
 const rows=get(k).map(i=>all[i]).filter(Boolean)
 html=title(k==='saved'?'我的收藏':'最近查询',rows.length+' 条')+(rows.length?(k==='recent'?'<button id="clear" class="pill">清空记录</button>':'')+list(rows):'<p>暂无记录。打开物质详情后，可在这里快速访问。</p>');break}
 case 'guide':html=guideNums.includes(n)?guide(n,opt!=='en'):'此指南编号无有效内容。';break
 case 'guides':html=title('橙页 · 应变指南','121、167 为空白编号')+'<div class="guides">'+guideNums.map(g=>'<a class="guide" href="#guide/'+g+'"><span class="badge orange">'+g+'</span>'+esc(guideName(g))+'</a>').join('')+'</div>';break
 case 'green':html=greenPage(null,n);break
 case 'dist':html=all[n].flag?greenPage(all[n].u,-1):'该条目未标绿';break
 case 'read':html=chineseReader(n);break
 case 'pdf':html=readerView(n)+'<div class="tabs"><a href="#read/'+n+'">切换中文阅读</a></div>';break
 default:html=home()
 }
 if(k==='read'||k==='pdf')html+='<div class="actions">'+(n>1?'<a class="pill" href="#'+k+'/'+(n-1)+'">‹ 上一页</a>':'')+'<a class="pill" href="#read/5">中文目录</a>'+(n<392?'<a class="pill" href="#'+k+'/'+(n+1)+'">下一页 ›</a>':'')+'</div>'
 main.innerHTML=(k?back:'')+html
 if($('prev'))$('prev').onclick=()=>internal?history.back():location.hash=''
 if($('clear'))$('clear').onclick=()=>{put('recent',[]);route()}
 if($('save'))$('save').onclick=()=>{let a=get('saved');put('saved',a.includes(n)?a.filter(i=>i!==n):[n,...a]);route(true)}
 if(k==='pdf'||k==='read'){
 $('go').onclick=()=>{if($('page').reportValidity()&&$('page').value)location.hash=k+'/'+Number($('page').value)}
 $('page').onkeydown=e=>{if(e.key==='Enter')$('go').click()}
 if(k==='pdf')draw(n,seq)
 }
 }catch(e){main.innerHTML=back+'<p>资料载入失败。请检查链接或联网刷新。</p>';console.error(e)}
}
function query(){
 const s=q.value.trim(),mode=location.hash.startsWith('#text/')?'text/':s?'q/':''
 history.replaceState(null,'','#'+mode+encodeURIComponent(s));route(true)
}
q.oninput=e=>{if(!e.isComposing)query()}
q.oncompositionend=query
$('search').onsubmit=e=>{e.preventDefault();query();q.blur()}
window.onhashchange=()=>{internal=true;route()}
route()
if('serviceWorker' in navigator){
 $('state').textContent='正在准备离线资料 · 安装说明'
 navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>$('state').textContent='● 离线就绪 · 安装说明').catch(()=>$('state').textContent='离线缓存不可用 · 安装说明')
}
